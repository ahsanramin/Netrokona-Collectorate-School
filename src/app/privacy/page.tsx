"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

/* ==========================================================================
 *  NETROKONA COLLECTORATE SCHOOL — PRIVACY POLICY (AURUM PRIME X EDITION)
 *  ==========================================================================
 *  File: app/privacy/page.tsx
 *  Institution: Netrokona Collectorate School (EIIN 138346 · est. 2016)
 *  Language: 100% English
 *  Aesthetic: Navy · Emerald · Gold · Cream
 *  ========================================================================== */

import { useEffect, useState, useMemo, useRef } from "react";
import { PageHeader } from "@/components/page-header";
import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";
import {
  ShieldCheck, Eye, Database, Cookie, UserCheck, Mail, ArrowRight,
  ShieldAlert, Sparkles, Lock, FileText, Clock, CheckCircle2,
  ArrowUp, Printer, Type, Minus, Plus, ChevronRight, BookOpen,
  AlertTriangle, Scale, Baby, RefreshCw, Phone, MapPin,
  Building2, Award, GraduationCap, Zap, Home, Hash, Send,
  Users, Key, Server, Globe, Bell, Filter, ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

/* ==========================================================================
 * SECTION 1: CONSTANTS & CONFIG
 * ========================================================================== */

const SCHOOL = {
  name: "Netrokona Collectorate School",
  short: "Netrokona Collectorate",
  eiin: "138346",
  established: "2016",
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
  address:
    "Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward 07), Netrokona 2400, Mymensingh Division, Bangladesh",
  managedBy: "Netrokona District Administration",
  classes: "6 – 10",
  students: "600+",
  teachers: "19",
  classrooms: "14",
};

const EASE = [0.22, 1, 0.36, 1] as const;
const FONT_STEPS = [0.88, 0.94, 1, 1.08, 1.16] as const;
const LAST_UPDATED = "January 2026";
const POLICY_VERSION = "v2.1";
const FONT_KEY = "ncs-privacy-font";

/* ==========================================================================
 * SECTION 2: POLICY DATA — 10 DETAILED SECTIONS
 * ========================================================================== */

const SECTIONS = [
  {
    id: "information-we-collect",
    icon: Eye,
    title: "1. Information We Collect",
    summary:
      "What data we gather from students, guardians, and visitors across our platform.",
    tone: "brand",
    content: [
      "Netrokona Collectorate School collects information that you voluntarily provide when interacting with our website, mobile services, and administrative portals. This includes:",
      "• Identity information — full name, father's name, mother's name, date of birth, blood group, and photograph (for admissions and school records).",
      "• Contact information — phone number, email address, current and permanent postal address.",
      "• Academic information — previous school, class applying for, prior academic certificates, and academic performance records.",
      "• Document uploads — birth certificate images, previous school certificates, passport-size photographs, and parent NID copies (for admission verification only).",
      "• Communication data — messages submitted through our contact form, admission inquiries, and feedback provided to the school administration.",
      "We also automatically collect limited technical data — browser type, device type, IP address, and referring page — purely for security, diagnostics, and service improvement. We do not use this data to personally identify visitors.",
    ],
  },
  {
    id: "how-we-use-it",
    icon: Database,
    title: "2. How We Use Your Information",
    summary:
      "The lawful purposes behind every piece of data we collect.",
    tone: "blue",
    content: [
      "Every piece of information you provide is used strictly for legitimate school operations. Specifically, we use your data to:",
      "• Process admission applications — verify eligibility, contact guardians, and issue formal admission decisions.",
      "• Maintain student academic records — attendance, exam results, certificates, and reporting to the Bangladesh education authorities.",
      "• Respond to inquiries — answer your questions through the contact form, phone, or email.",
      "• Publish school notices — share announcements about exams, events, holidays, and administrative changes.",
      "• Improve our services — analyze aggregate usage patterns (never individual tracking) to make the website faster and more usable.",
      "• Ensure security — detect unauthorized access attempts, prevent abuse of the admission portal, and protect the integrity of school data.",
      "We never sell, rent, or trade your personal information. We do not use your data for advertising, marketing to third parties, or any commercial purpose.",
    ],
  },
  {
    id: "data-security",
    icon: ShieldCheck,
    title: "3. Data Security Measures",
    summary:
      "The technical and organizational safeguards protecting your information.",
    tone: "emerald",
    content: [
      "Protecting your data is our highest technical priority. We enforce multiple layers of security across our platform:",
      "• Encrypted transmission — all data between your browser and our servers uses HTTPS/TLS 1.3 encryption.",
      "• Secure storage — data is stored on MongoDB Atlas with encryption at rest and role-based access controls.",
      "• Authentication — administrative accounts are protected with strong passwords, rate limiting, and session expiration.",
      "• Access controls — only authorized school administrators can access sensitive records, and every access is audit-logged.",
      "• Backups — regular automated backups protect against accidental data loss.",
      "• Least privilege — every system component and staff member has access only to what is strictly needed for their role.",
      "While no online system can guarantee absolute security, we continuously review our practices and respond promptly to any vulnerability reports.",
    ],
  },
  {
    id: "cookies",
    icon: Cookie,
    title: "4. Cookies & Tracking",
    summary:
      "The minimal cookies we use and how to control them.",
    tone: "amber",
    content: [
      "We use a small number of cookies and similar technologies for essential functionality only:",
      "• Session cookies — keep you signed in to the administrative dashboard and protect against unauthorized actions.",
      "• Preference cookies — remember your selected theme (light or dark) and font-size settings on this website.",
      "• Security cookies — help us detect and block abusive traffic patterns.",
      "We do NOT use advertising cookies, cross-site trackers, Facebook Pixels, Google Analytics, or any third-party surveillance tools. This website is tracker-free by design.",
      "You may disable cookies in your browser settings at any time. However, disabling essential cookies may prevent you from logging in to the administrative dashboard.",
    ],
  },
  {
    id: "data-sharing",
    icon: Users,
    title: "5. Data Sharing & Disclosure",
    summary:
      "When and with whom your information may be shared.",
    tone: "rose",
    content: [
      "Netrokona Collectorate School does not sell or rent your personal information. We share data only in the following limited circumstances:",
      "• Educational authorities — when required by the Directorate of Secondary and Higher Education (DSHE), the Ministry of Education, or the Netrokona District Administration for official reporting.",
      "• Legal obligations — if required by a valid court order, subpoena, or statutory obligation under Bangladeshi law.",
      "• Safety emergencies — if disclosure is necessary to protect a student, guardian, or staff member from imminent harm.",
      "• Service providers — trusted vendors (such as MongoDB Atlas for hosting and Resend for transactional email) process data on our behalf under strict confidentiality agreements. They may not use your data for any other purpose.",
      "We never share data for advertising, marketing, or commercial profiling.",
    ],
  },
  {
    id: "data-retention",
    icon: Clock,
    title: "6. Data Retention",
    summary:
      "How long we keep your data and why.",
    tone: "brand",
    content: [
      "We retain your information only for as long as needed to fulfill the purposes described in this policy, or as required by law:",
      "• Admission applications — rejected applications are deleted within 12 months of the decision. Approved applications become part of the permanent student record.",
      "• Student academic records — retained permanently, as required by Bangladesh education regulations and for issuing future transcripts or certificates.",
      "• Contact form submissions — retained for up to 24 months to allow follow-up conversations.",
      "• Session data — automatically expires 7 days after last activity.",
      "• Audit logs — retained for 12 months for security review purposes.",
      "When the retention period ends, data is securely deleted or irreversibly anonymized.",
    ],
  },
  {
    id: "your-rights",
    icon: UserCheck,
    title: "7. Your Rights",
    summary:
      "What you can request about your personal data at any time.",
    tone: "emerald",
    content: [
      "Under applicable data protection practices, every student, guardian, and visitor has the following rights regarding their personal information:",
      "• Right to access — request a copy of all personal data we hold about you.",
      "• Right to correction — request correction of any inaccurate or incomplete information.",
      "• Right to deletion — request deletion of your data where we are not legally required to retain it.",
      "• Right to restrict processing — request that we stop using your data for specific purposes.",
      "• Right to object — object to any processing you believe is unlawful or unnecessary.",
      "• Right to lodge a complaint — contact us or the appropriate educational authority if you believe your data has been mishandled.",
      "To exercise any of these rights, email us at " +
        SCHOOL.email +
        " with the subject line 'Data Rights Request'. We respond within 30 days.",
    ],
  },
  {
    id: "childrens-privacy",
    icon: Baby,
    title: "8. Children's Privacy",
    summary:
      "Special protections for our under-18 student population.",
    tone: "blue",
    content: [
      "Because our institution serves students in grades " +
        SCHOOL.classes +
        ", protecting children's privacy is especially important:",
      "• All admission forms and student record submissions must be completed by a parent or legal guardian on behalf of the student.",
      "• We do not knowingly collect personal information directly from children under 18 without verified guardian consent.",
      "• Photographs of students published on the school website or gallery are done so only with documented guardian permission.",
      "• If a guardian wishes to remove their child's information or photograph from our website, they may contact the school office and we will process the request within 7 business days.",
      "• We do not allow targeted advertising, profiling, or behavioral tracking of any kind on this website — regardless of user age.",
    ],
  },
  {
    id: "changes",
    icon: RefreshCw,
    title: "9. Changes to This Policy",
    summary:
      "How we keep this policy current and how you'll be notified.",
    tone: "amber",
    content: [
      "This Privacy Policy is reviewed periodically and updated to reflect changes in our practices, technology, or legal obligations.",
      "• The 'Last Updated' date at the top of this page reflects the most recent revision.",
      "• Material changes will be announced on the school notice board and by email to registered users.",
      "• Continued use of the website after an update constitutes acceptance of the revised policy.",
      "• The current version of this policy is " +
        POLICY_VERSION +
        " and supersedes all prior versions.",
      "If you disagree with any future changes, you may exercise your data deletion rights at any time by contacting us.",
    ],
  },
  {
    id: "contact",
    icon: Mail,
    title: "10. Contact Us",
    summary:
      "Who to reach for any privacy-related question or request.",
    tone: "brand",
    content: [
      "For any privacy questions, data access requests, or concerns regarding this policy, please contact the school administration:",
      "• Email — " + SCHOOL.email,
      "• Phone — " + SCHOOL.phone,
      "• Postal address — " + SCHOOL.address,
      "• In-person — Visit the school office during regular office hours (Sunday to Thursday, 9:00 AM – 4:00 PM).",
      "You may also use the 'Contact Support' button in the sidebar of this page to send us a message directly through the website.",
      "We are committed to resolving every privacy concern promptly and transparently.",
    ],
  },
] as const;

/* ==========================================================================
 * SECTION 3: UTILITIES
 * ========================================================================== */

function estimateReadingTime(): number {
  const totalWords = SECTIONS.reduce((acc, s) => {
    const text = [s.summary, ...s.content].join(" ");
    return acc + text.trim().split(/\s+/).length;
  }, 0);
  return Math.max(1, Math.ceil(totalWords / 220));
}

/* ==========================================================================
 * SECTION 4: MAIN COMPONENT
 * ========================================================================== */

export default function PrivacyPage() {
  const [fontStep, setFontStep] = useState(2);
  const [activeSection, setActiveSection] = useState<string>("information-we-collect");
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [copied, setCopied] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  /* -------------------- Reading progress -------------------- */
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  /* -------------------- Reading time -------------------- */
  const minutesRead = useMemo(() => estimateReadingTime(), []);

  /* -------------------- Load saved font step -------------------- */
  useEffect(() => {
    try {
      const saved = localStorage.getItem(FONT_KEY);
      if (saved !== null) {
        const n = parseInt(saved, 10);
        if (!isNaN(n) && n >= 0 && n < FONT_STEPS.length) setFontStep(n);
      }
    } catch {
      /* noop */
    }
  }, []);

  /* -------------------- Back-to-top visibility -------------------- */
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* -------------------- Active section tracking -------------------- */
  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect();
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: [0.1, 0.25, 0.5] }
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    observerRef.current = observer;
    return () => observer.disconnect();
  }, []);

  /* -------------------- Handlers -------------------- */
  const bumpFont = (dir: 1 | -1) => {
    setFontStep((s) => {
      const next = Math.max(0, Math.min(FONT_STEPS.length - 1, s + dir));
      try {
        localStorage.setItem(FONT_KEY, String(next));
      } catch {
        /* noop */
      }
      return next;
    });
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") window.print();
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SCHOOL.email);
      setCopied(true);
      toast.success("Email address copied!");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Could not copy email");
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ==========================================================================
   * RENDER
   * ========================================================================== */
  return (
    <>
      {/* Reading progress bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-500 via-amber-500 to-brand-500 origin-left z-[60]"
        aria-hidden="true"
      />

      <PageHeader
        title="Privacy Policy"
        subtitle={`Last updated: ${LAST_UPDATED} · Version ${POLICY_VERSION}`}
        breadcrumbs={[{ label: "Privacy" }]}
      />

      {/* ===================================================================
       *  HERO COMMITMENT BANNER
       * =================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pt-12 lg:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-[var(--card)]/90 via-[var(--card)]/70 to-brand-500/[0.04] backdrop-blur-xl border border-[var(--border)] shadow-2xl shadow-black/[0.04] p-7 sm:p-10 lg:p-12"
        >
          {/* Decorations */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand-500/[0.10] rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-amber-500/[0.08] rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent" />
          <div
            className="absolute inset-0 opacity-[0.04] pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, var(--fg) 1px, transparent 0)",
              backgroundSize: "28px 28px",
            }}
          />

          <div className="relative flex flex-col lg:flex-row lg:items-center gap-8">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 ring-1 ring-brand-500/20 text-[10px] font-black text-brand-500 uppercase tracking-[0.2em]">
                  <ShieldCheck className="h-3 w-3" strokeWidth={2.5} />
                  Your Privacy, Protected
                </div>
                <Badge
                  variant="secondary"
                  className="px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] rounded-full ring-1 ring-inset ring-[var(--border)]"
                >
                  {POLICY_VERSION} · {LAST_UPDATED}
                </Badge>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-display leading-[1.1] tracking-tight mb-4">
                Your trust is our{" "}
                <span className="bg-gradient-to-r from-amber-500 via-brand-500 to-amber-500 bg-clip-text text-transparent">
                  top priority
                </span>
                .
              </h2>
              <p className="text-[15px] sm:text-base text-[var(--fg-muted)] leading-relaxed font-medium max-w-2xl">
                At{" "}
                <strong className="text-[var(--fg)]">
                  {SCHOOL.name}
                </strong>
                , we treat the personal information of our students, guardians,
                and visitors with the highest standard of care. This policy
                explains — in plain, transparent language — exactly what we
                collect, why we collect it, and how we protect it.
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-6">
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--card)]/80 hover:bg-[var(--card)] border border-[var(--border)] hover:border-brand-500/40 text-[var(--fg-muted)] hover:text-brand-500 text-[11px] uppercase tracking-[0.14em] font-black transition-all duration-300"
                >
                  <Printer className="h-3.5 w-3.5" strokeWidth={2.5} />
                  Print Policy
                </button>
                <button
                  onClick={copyEmail}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--card)]/80 hover:bg-[var(--card)] border border-[var(--border)] hover:border-brand-500/40 text-[var(--fg-muted)] hover:text-brand-500 text-[11px] uppercase tracking-[0.14em] font-black transition-all duration-300"
                >
                  {copied ? (
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-emerald-500"
                      strokeWidth={2.5}
                    />
                  ) : (
                    <Mail className="h-3.5 w-3.5" strokeWidth={2.5} />
                  )}
                  {copied ? "Copied" : "Copy Email"}
                </button>
                <span className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[var(--bg-soft)]/80 border border-[var(--border)] text-[var(--fg-muted)] text-[11px] font-black">
                  <Clock className="h-3.5 w-3.5 text-brand-500" strokeWidth={2.5} />
                  {minutesRead} min read
                </span>
              </div>
            </div>

            {/* Commitment stats */}
            <div className="grid grid-cols-2 gap-3 w-full lg:w-auto lg:min-w-[280px]">
              {[
                { icon: Lock, label: "Encrypted", sub: "TLS 1.3", tone: "emerald" },
                { icon: ShieldCheck, label: "Audited", sub: "Access", tone: "brand" },
                { icon: Eye, label: "Tracker-Free", sub: "Design", tone: "amber" },
                { icon: Users, label: "Guardian", sub: "Controlled", tone: "blue" },
              ].map(({ icon: Icon, label, sub, tone }) => (
                <div
                  key={label}
                  className={`relative p-4 rounded-2xl bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] overflow-hidden ${
                    tone === "emerald"
                      ? "hover:border-emerald-500/40"
                      : tone === "amber"
                      ? "hover:border-amber-500/40"
                      : tone === "blue"
                      ? "hover:border-blue-500/40"
                      : "hover:border-brand-500/40"
                  } transition-colors duration-300`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg grid place-items-center mb-2 ring-1 ring-inset ${
                      tone === "emerald"
                        ? "bg-emerald-500/10 ring-emerald-500/20 text-emerald-500"
                        : tone === "amber"
                        ? "bg-amber-500/10 ring-amber-500/20 text-amber-500"
                        : tone === "blue"
                        ? "bg-blue-500/10 ring-blue-500/20 text-blue-500"
                        : "bg-brand-500/10 ring-brand-500/20 text-brand-500"
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={2.5} />
                  </div>
                  <div className="text-[12px] font-black leading-tight mb-0.5">
                    {label}
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-70">
                    {sub}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ===================================================================
       *  MAIN SECTION
       * =================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 py-12 lg:py-20 grid lg:grid-cols-12 gap-10 lg:gap-16 overflow-hidden">
        {/* Ambient background */}
        <div className="absolute inset-0 -z-20 pointer-events-none">
          <div className="absolute top-0 -right-24 w-[560px] h-[560px] bg-brand-500/[0.07] rounded-full blur-[120px]" />
          <div className="absolute top-1/3 -left-24 w-[480px] h-[480px] bg-blue-500/[0.04] rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-[520px] h-[520px] bg-amber-500/[0.04] rounded-full blur-3xl" />
        </div>

        {/* ===================================================================
         *  LEFT SIDEBAR — STICKY TOC + CONTROLS
         * =================================================================== */}
        <aside className="lg:col-span-4">
          <div className="sticky top-32 space-y-5">
            {/* TOC Card */}
            <div className="relative p-6 rounded-[2rem] bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] shadow-2xl shadow-black/[0.04] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-brand-500/[0.06] rounded-full blur-2xl pointer-events-none" />

              <h3 className="relative text-[10px] font-black uppercase tracking-[0.2em] text-[var(--fg-muted)] mb-5 flex items-center gap-2.5">
                <div className="relative w-8 h-8 rounded-lg bg-brand-500/10 ring-1 ring-brand-500/20 text-brand-500 grid place-items-center">
                  <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/[0.08] to-transparent pointer-events-none" />
                  <BookOpen className="h-4 w-4 relative" strokeWidth={2.5} />
                </div>
                Table of Contents
              </h3>

              <nav className="relative space-y-0.5 max-h-[60vh] overflow-y-auto pr-1">
                {SECTIONS.map((section, i) => {
                  const isActive = activeSection === section.id;
                  return (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      className={`group/nav relative flex items-center gap-3 px-3 py-2 rounded-xl text-[12px] font-bold transition-all duration-300 ${
                        isActive
                          ? "bg-brand-500/10 text-brand-500 border border-brand-500/20"
                          : "text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/[0.06] border border-transparent hover:border-[var(--primary)]/20"
                      }`}
                    >
                      <span
                        className={`shrink-0 text-[10px] font-black tabular-nums tracking-tighter transition-colors ${
                          isActive
                            ? "text-brand-500"
                            : "text-[var(--fg-muted)]/60 group-hover/nav:text-[var(--primary)]/70"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="tracking-tight leading-snug truncate group-hover/nav:translate-x-0.5 transition-transform duration-300">
                        {section.title.replace(/^\d+\.\s*/, "")}
                      </span>
                      {isActive && (
                        <ChevronRight
                          className="h-3 w-3 ml-auto shrink-0 text-brand-500"
                          strokeWidth={2.5}
                        />
                      )}
                    </a>
                  );
                })}
              </nav>
            </div>

            {/* Reading controls */}
            <div className="relative p-5 rounded-[1.5rem] bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] shadow-xl shadow-black/[0.03] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />

              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)]">
                  <Type className="h-3.5 w-3.5 text-[var(--primary)]" strokeWidth={2.5} />
                  Reading Settings
                </div>
                <span className="text-[10px] font-mono tabular-nums font-black text-[var(--fg-muted)]">
                  {Math.round(FONT_STEPS[fontStep] * 100)}%
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() => bumpFont(-1)}
                  disabled={fontStep === 0}
                  className="flex-1 inline-flex items-center justify-center h-9 rounded-lg bg-[var(--bg-soft)]/80 border border-[var(--border)] hover:border-brand-500/40 text-[var(--fg-muted)] hover:text-brand-500 disabled:opacity-30 disabled:pointer-events-none transition-all duration-200"
                  aria-label="Decrease font size"
                >
                  <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
                <div className="flex-1 flex items-center justify-center gap-0.5 h-9">
                  {FONT_STEPS.map((_, i) => (
                    <span
                      key={i}
                      className={`w-1 rounded-full transition-all duration-300 ${
                        i === fontStep
                          ? "h-4 bg-brand-500"
                          : "h-1.5 bg-[var(--fg-muted)] opacity-30"
                      }`}
                    />
                  ))}
                </div>
                <button
                  onClick={() => bumpFont(1)}
                  disabled={fontStep === FONT_STEPS.length - 1}
                  className="flex-1 inline-flex items-center justify-center h-9 rounded-lg bg-[var(--bg-soft)]/80 border border-[var(--border)] hover:border-brand-500/40 text-[var(--fg-muted)] hover:text-brand-500 disabled:opacity-30 disabled:pointer-events-none transition-all duration-200"
                  aria-label="Increase font size"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
              </div>
            </div>

            {/* Need Help CTA */}
            <div className="relative p-6 rounded-[2rem] gradient-brand text-white shadow-2xl shadow-brand-500/25 overflow-hidden group">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/[0.12] rounded-full blur-3xl group-hover:scale-150 transition-transform duration-[900ms] pointer-events-none" />
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-amber-400/[0.15] rounded-full blur-2xl group-hover:scale-125 transition-transform duration-[900ms] pointer-events-none" />
              <div
                className="absolute inset-0 opacity-[0.08] pointer-events-none"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
                  backgroundSize: "24px 24px",
                }}
              />
              <div className="absolute -bottom-4 -right-2 text-[120px] font-black leading-none text-white/[0.06] select-none pointer-events-none tracking-tighter">
                ★
              </div>

              <div className="relative z-10">
                <h4 className="font-bold text-lg mb-2 tracking-tight drop-shadow-sm">
                  Have privacy concerns?
                </h4>
                <p className="text-white/85 text-sm mb-5 leading-relaxed font-medium">
                  Our administration team is here to help. Reach out for any
                  data-related question or request.
                </p>
                <Link href="/contact">
                  <Button
                    variant="outline"
                    className="w-full bg-white/10 backdrop-blur-md border-white/25 text-white hover:bg-white hover:text-[var(--primary)] hover:border-white rounded-xl font-bold ring-1 ring-inset ring-white/20 transition-all duration-300 group/cta"
                  >
                    Contact Support
                    <ArrowRight
                      className="h-4 w-4 ml-2 transition-transform duration-300 group-hover/cta:translate-x-1"
                      strokeWidth={2.5}
                    />
                  </Button>
                </Link>
              </div>
            </div>

            {/* School Card */}
            <div className="relative p-5 rounded-[1.5rem] bg-gradient-to-br from-[var(--card)]/80 via-[var(--card)]/60 to-amber-500/[0.03] backdrop-blur-xl border border-[var(--border)] shadow-xl shadow-black/[0.03] overflow-hidden">
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-500/[0.08] rounded-full blur-2xl pointer-events-none" />

              <div className="relative flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 ring-1 ring-amber-500/20 text-amber-600 grid place-items-center">
                  <GraduationCap className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div className="text-[10px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)]">
                  Data Controller
                </div>
              </div>

              <div className="relative space-y-1.5 text-[12px] leading-relaxed">
                <div className="font-black text-[var(--fg)]">
                  {SCHOOL.name}
                </div>
                <div className="text-[var(--fg-muted)] font-medium text-[11px]">
                  Managed by {SCHOOL.managedBy}
                </div>
                <div className="text-[var(--fg-muted)] font-medium">
                  EIIN {SCHOOL.eiin} · Est. {SCHOOL.established}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* ===================================================================
         *  RIGHT CONTENT
         * =================================================================== */}
        <div className="lg:col-span-8 space-y-5">
          {/* Intro / Pledge Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative p-8 sm:p-10 rounded-[2.5rem] bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] shadow-2xl shadow-black/[0.04] mb-10 overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/60 to-transparent pointer-events-none" />
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-4 right-6 text-[120px] font-black leading-none text-[var(--fg)]/[0.025] select-none pointer-events-none tracking-tighter">
              §
            </div>

            <div className="relative">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 ring-1 ring-brand-500/20 text-[10px] font-black text-brand-500 uppercase tracking-[0.2em] mb-4">
                <Sparkles className="h-3 w-3" strokeWidth={2.5} /> Our Pledge
              </div>

              <h2 className="text-3xl lg:text-4xl font-black font-display mb-4 tracking-tight leading-tight">
                Your privacy{" "}
                <span className="bg-gradient-to-r from-amber-500 to-brand-500 bg-clip-text text-transparent">
                  matters deeply
                </span>
                .
              </h2>
              <p
                className="text-[var(--fg-muted)] leading-[1.85] font-medium mb-6"
                style={{ fontSize: `${FONT_STEPS[fontStep]}rem` }}
              >
                <strong className="text-[var(--fg)]">
                  {SCHOOL.name}
                </strong>{" "}
                is committed to protecting the personal information of every
                student, guardian, teacher, and visitor who interacts with our
                platform. We believe transparency builds trust — this policy
                outlines exactly how we collect, use, share, and safeguard your
                data. No hidden clauses. No dark patterns. No third-party
                surveillance. Just honest data practices for a school community
                we're proud to serve.
              </p>

              {/* Mini stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-6 border-t border-[var(--border)]">
                {[
                  { icon: ShieldCheck, value: "AES-256", label: "Encryption" },
                  { icon: Eye, value: "Zero", label: "Ad Trackers" },
                  { icon: Clock, value: "30d", label: "Data Requests" },
                  { icon: Award, value: "DSHE", label: "Compliant" },
                ].map(({ icon: Icon, value, label }) => (
                  <div
                    key={label}
                    className="text-center px-2 py-2.5 rounded-xl bg-[var(--bg-soft)]/60 backdrop-blur-sm border border-[var(--border)]"
                  >
                    <Icon
                      className="h-3.5 w-3.5 mx-auto mb-1 text-[var(--primary)]"
                      strokeWidth={2.5}
                    />
                    <div className="text-[13px] font-black tabular-nums leading-none mb-1">
                      {value}
                    </div>
                    <div className="text-[9px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] opacity-70">
                      {label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* ============================================================
           *  SECTION CARDS
           * ============================================================ */}
          {SECTIONS.map((section, index) => {
            const Icon = section.icon;
            const tone = section.tone;
            const toneMap: Record<
              string,
              { ring: string; bg: string; text: string }
            > = {
              brand: {
                ring: "ring-brand-500/25",
                bg: "bg-brand-500/10",
                text: "text-brand-500",
              },
              blue: {
                ring: "ring-blue-500/25",
                bg: "bg-blue-500/10",
                text: "text-blue-500",
              },
              emerald: {
                ring: "ring-emerald-500/25",
                bg: "bg-emerald-500/10",
                text: "text-emerald-500",
              },
              amber: {
                ring: "ring-amber-500/25",
                bg: "bg-amber-500/10",
                text: "text-amber-500",
              },
              rose: {
                ring: "ring-rose-500/25",
                bg: "bg-rose-500/10",
                text: "text-rose-500",
              },
            };
            const tones = toneMap[tone] || toneMap.brand;

            return (
              <motion.div
                key={section.id}
                id={section.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.04,
                  ease: EASE,
                }}
                className="scroll-mt-32 relative group"
              >
                <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-brand-500/[0.1] via-transparent to-blue-500/[0.06] opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none" />

                <div className="relative p-7 sm:p-10 rounded-[2rem] bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.04] transition-all duration-500 overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
                  <div className="absolute -top-16 -right-16 w-40 h-40 bg-brand-500/[0.05] rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                  <div className="absolute top-3 right-6 text-[80px] font-black leading-none text-[var(--fg)]/[0.025] select-none pointer-events-none tracking-tighter group-hover:text-[var(--fg)]/[0.04] transition-colors duration-500">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div className="relative">
                    {/* Header row */}
                    <div className="flex items-start gap-4 mb-4">
                      <div
                        className={`relative shrink-0 w-12 h-12 rounded-2xl ${tones.bg} ring-1 ring-inset ${tones.ring} grid place-items-center ${tones.text} group-hover:scale-110 group-hover:-rotate-3 transition-all duration-500`}
                      >
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.06] to-transparent pointer-events-none" />
                        <Icon
                          className="h-5 w-5 relative"
                          strokeWidth={2.5}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl sm:text-2xl font-bold text-[var(--fg)] tracking-tight leading-snug mb-1.5">
                          {section.title}
                        </h3>
                        <p className="text-[12px] font-semibold text-[var(--fg-muted)] opacity-80 leading-relaxed">
                          {section.summary}
                        </p>
                      </div>
                    </div>

                    {/* Body content — expandable paragraphs */}
                    <div
                      className="space-y-3 text-[var(--fg-muted)] leading-[1.85] font-medium sm:pl-16"
                      style={{ fontSize: `${FONT_STEPS[fontStep]}rem` }}
                    >
                      {section.content.map((paragraph, pIdx) => {
                        const isBullet = paragraph.startsWith("•");
                        return (
                          <p
                            key={pIdx}
                            className={
                              isBullet
                                ? "pl-1 pl-0 text-[var(--fg-soft)] border-l-2 border-transparent hover:border-brand-500/30 pl-3 transition-colors duration-300"
                                : ""
                            }
                          >
                            {paragraph}
                          </p>
                        );
                      })}
                    </div>
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/0 to-transparent group-hover:via-brand-500/50 transition-all duration-500" />
                </div>
              </motion.div>
            );
          })}

          {/* ============================================================
           *  CLOSING VERIFICATION CARD
           * ============================================================ */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative p-8 sm:p-10 rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-emerald-500/[0.06] via-[var(--card)]/80 to-brand-500/[0.04] backdrop-blur-xl border border-emerald-500/20 shadow-2xl shadow-emerald-500/[0.06]"
          >
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/60 to-transparent" />
            <div className="absolute -top-20 -right-20 w-56 h-56 bg-emerald-500/[0.08] rounded-full blur-3xl pointer-events-none" />

            <div className="relative flex flex-col sm:flex-row items-start gap-5">
              <div className="relative shrink-0">
                <div className="absolute inset-0 -m-2 bg-emerald-500/15 rounded-full blur-xl" />
                <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white grid place-items-center shadow-lg shadow-emerald-500/30 ring-2 ring-white/20">
                  <ShieldCheck className="h-7 w-7" strokeWidth={2.5} />
                </div>
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge
                    variant="secondary"
                    className="px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] rounded-full bg-emerald-500/10 text-emerald-600 ring-1 ring-inset ring-emerald-500/20"
                  >
                    <CheckCircle2 className="h-3 w-3 mr-1" strokeWidth={2.5} />
                    Verified & Official
                  </Badge>
                  <span className="text-[10px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] font-mono">
                    {POLICY_VERSION} · {LAST_UPDATED}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black tracking-tight mb-2">
                  This policy is our binding commitment to you.
                </h3>
                <p className="text-[var(--fg-muted)] text-sm leading-relaxed font-medium">
                  Published and enforced by the school administration of{" "}
                  <strong className="text-[var(--fg)]">
                    {SCHOOL.name}
                  </strong>
                  . Should you have any questions or wish to exercise your data
                  rights, we are only one message away.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] uppercase tracking-[0.14em] font-black shadow-lg shadow-emerald-500/25 transition-all duration-300 group/cta"
                  >
                    Contact Us
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover/cta:translate-x-0.5"
                      strokeWidth={2.5}
                    />
                  </Link>
                  <a
                    href={`mailto:${SCHOOL.email}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--card)]/80 hover:bg-[var(--card)] border border-[var(--border)] hover:border-emerald-500/40 text-[var(--fg-muted)] hover:text-emerald-500 text-[11px] uppercase tracking-[0.14em] font-black transition-all duration-300"
                  >
                    <Mail className="h-3.5 w-3.5" strokeWidth={2.5} />
                    {SCHOOL.email}
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===================================================================
       *  BACK-TO-TOP FLOATING BUTTON
       * =================================================================== */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.3, ease: EASE }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-50 w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-500/80 hover:from-brand-500 hover:to-brand-500 text-white grid place-items-center shadow-2xl shadow-brand-500/30 hover:shadow-brand-500/50 hover:-translate-y-1 transition-all duration-300 group"
            aria-label="Back to top"
          >
            <ArrowUp
              className="h-5 w-5 group-hover:-translate-y-0.5 transition-transform"
              strokeWidth={2.5}
            />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Print stylesheet */}
      <style jsx global>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          header,
          aside,
          nav,
          footer,
          [aria-label="Back to top"],
          .no-print {
            display: none !important;
          }
          article,
          section {
            padding: 0 !important;
            margin: 0 !important;
          }
          .print-only {
            display: block !important;
          }
        }
      `}</style>
    </>
  );
}
