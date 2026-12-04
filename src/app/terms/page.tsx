"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

/* ==========================================================================
 *  NETROKONA COLLECTORATE SCHOOL — TERMS OF SERVICE (AURUM PRIME X EDITION)
 *  ==========================================================================
 *  File: app/terms/page.tsx
 *  Institution: Netrokona Collectorate School (EIIN 138346 · est. 2016)
 *  Language: 100% English
 *  Aesthetic: Navy · Emerald · Gold · Cream
 *  ========================================================================== */

import { useEffect, useState, useMemo, useRef } from "react";
import { PageHeader } from "@/components/page-header";
import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";
import {
  FileCheck2, Copyright, User, GraduationCap, Scale, RefreshCw,
  ArrowRight, ArrowLeft, ShieldAlert, Sparkles, Gavel, Lock,
  FileText, Clock, CheckCircle2, ArrowUp, Printer, Type, Minus,
  Plus, ChevronRight, BookOpen, AlertTriangle, Users, Baby,
  Ban, Gavel as GavelIcon, MapPin, Phone, Mail, Award, BadgeCheck,
  Building2, Zap, Home, Shield, ShieldCheck, Fingerprint,
  ExternalLink, Hash, Bell, UserCheck, Key, Server, Globe,
  Send, MessageSquare, ChevronLeft, Info, Star,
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
  classes: "6 – 10",
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
  address:
    "Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward 07), Netrokona 2400, Mymensingh Division, Bangladesh",
  managedBy: "Netrokona District Administration",
  motto: "Knowledge · Discipline · Service",
  students: "600+",
  teachers: "19",
  classrooms: "14",
};

const EASE = [0.22, 1, 0.36, 1] as const;
const FONT_STEPS = [0.88, 0.94, 1, 1.08, 1.16] as const;
const LAST_UPDATED = "January 2026";
const TERMS_VERSION = "v2.1";
const FONT_KEY = "ncs-terms-font";

/* ==========================================================================
 * SECTION 2: TERMS DATA — 12 DETAILED SECTIONS
 * ========================================================================== */

const SECTIONS = [
  {
    id: "acceptance-of-terms",
    icon: FileCheck2,
    title: "1. Acceptance of Terms",
    summary:
      "By using this site, you accept the full terms outlined in this document.",
    tone: "amber",
    content: [
      "By accessing, browsing, or otherwise using the website, services, and digital platforms of Netrokona Collectorate School — including but not limited to the notice board, admission portal, faculty directory, gallery, and dashboard — you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.",
      "These Terms constitute a legally binding agreement between you (the visitor, student, guardian, or staff member) and Netrokona Collectorate School, managed by the Netrokona District Administration.",
      "If you do not agree with any part of these terms, you must immediately discontinue use of the website and all associated services.",
      "Continued use of the website following any modification to these Terms signifies your acceptance of the updated version.",
    ],
  },
  {
    id: "eligibility-registration",
    icon: User,
    title: "2. Eligibility & Account Registration",
    summary:
      "Who can register, what information is required, and the accuracy obligation.",
    tone: "blue",
    content: [
      "Our platform is designed for three categories of users: students, guardians, and verified staff/administrators of the school.",
      "• Students under 18 must have their account created and managed by a parent or legal guardian. Direct registration by minors without guardian consent is not permitted.",
      "• You must provide accurate, current, and complete information during registration — including your legal name and a working email address.",
      "• You are responsible for maintaining the confidentiality of your login credentials. Do not share your password with anyone.",
      "• You agree to notify the school administration immediately if you suspect any unauthorized access to your account.",
      "• The school reserves the right to refuse registration or suspend accounts that contain false information or are created for fraudulent purposes.",
    ],
  },
  {
    id: "use-of-content",
    icon: Copyright,
    title: "3. Use of Content & Intellectual Property",
    summary:
      "What you may and may not do with content on this website.",
    tone: "amber",
    content: [
      "All content published on this website — including text, images, graphics, logos, documents, faculty photos, and the site's visual design — is the property of Netrokona Collectorate School unless otherwise credited.",
      "You may:",
      "• View, download, and print pages for personal, non-commercial, and educational use.",
      "• Share official notices through social media with proper attribution to Netrokona Collectorate School.",
      "• Reference content in student projects, research, and official school communications.",
      "You may NOT:",
      "• Reproduce, republish, or redistribute substantial portions of content for commercial purposes.",
      "• Modify, alter, or create derivative works from official school imagery or documents without written permission.",
      "• Use the school's name, logo, or branding to imply endorsement or partnership without authorization.",
      "• Scrape, harvest, or systematically extract data from the website using automated tools.",
    ],
  },
  {
    id: "user-accounts",
    icon: Lock,
    title: "4. User Accounts & Security",
    summary:
      "Your responsibilities for keeping your account safe and secure.",
    tone: "emerald",
    content: [
      "Accounts on this platform are protected by industry-standard authentication practices, but the ultimate responsibility for account security rests with you.",
      "• You are fully responsible for all activity that occurs under your account, whether authorized or not.",
      "• Passwords must be at least 8 characters and should include a mix of uppercase letters, numbers, and special characters where possible.",
      "• Sessions automatically expire after 7 days of inactivity to reduce exposure.",
      "• Do not reuse passwords from other services.",
      "• Report suspicious activity immediately to " + SCHOOL.email,
      "• The school is not liable for any loss or damage caused by unauthorized use of your account credentials.",
    ],
  },
  {
    id: "admission",
    icon: GraduationCap,
    title: "5. Admission & Enrollment",
    summary:
      "How applications work and what submission does and does not guarantee.",
    tone: "blue",
    content: [
      "The online admission portal allows guardians to submit applications for students in classes " + SCHOOL.classes + ". Please note the following important terms:",
      "• Submission of an application does NOT guarantee enrollment, admission, or seat availability.",
      "• All applications are subject to assessment based on academic background, available seats, and the school's admission policy set by the Netrokona District Administration.",
      "• Document verification is mandatory. Any fraudulent, altered, or incomplete documents will result in immediate disqualification.",
      "• The school reserves the right to reject any application without obligation to provide a reason beyond the official admission criteria.",
      "• Admission decisions are final and binding. Disputed decisions may be appealed in writing to the school office within 15 days of the decision.",
      "• Fees, once paid (if applicable), are governed by the separate fee schedule published by the school.",
    ],
  },
  {
    id: "acceptable-use",
    icon: Ban,
    title: "6. Acceptable Use Policy",
    summary:
      "Prohibited behaviors that violate the terms of this platform.",
    tone: "rose",
    content: [
      "While using this website and its services, you agree that you will not:",
      "• Post, transmit, or upload any content that is unlawful, defamatory, obscene, threatening, or harassing.",
      "• Impersonate any person, including school administrators, teachers, or other students.",
      "• Attempt to gain unauthorized access to any portion of the website, servers, or databases.",
      "• Introduce viruses, malware, spyware, or any other harmful code.",
      "• Use the platform to spam, phish, or conduct fraudulent activities.",
      "• Harass, threaten, or intimidate other users, students, or staff through any interactive features.",
      "• Violate any applicable local, national, or international law.",
      "Violation of this policy may result in immediate account termination, reporting to the appropriate authorities, and civil or criminal liability where applicable.",
    ],
  },
  {
    id: "privacy-crossref",
    icon: ShieldCheck,
    title: "7. Privacy & Data Protection",
    summary:
      "How our Privacy Policy integrates with these Terms.",
    tone: "emerald",
    content: [
      "Your use of this website is also governed by our Privacy Policy, which explains in detail how we collect, use, share, and protect your personal information.",
      "• The Privacy Policy is incorporated into these Terms by reference.",
      "• Where there is any conflict between these Terms and the Privacy Policy regarding data handling, the Privacy Policy takes precedence.",
      "• Key data protections include: AES-256 encryption at rest, TLS 1.3 in transit, role-based access controls, and full audit logging of administrative actions.",
      "• We do not use advertising trackers, cross-site pixels, or behavioral profiling tools.",
      "• Students' personal information and photographs are protected by additional children's privacy safeguards.",
      "We encourage you to read the complete Privacy Policy at " + "/privacy" + " before using the platform.",
    ],
  },
  {
    id: "third-party",
    icon: Globe,
    title: "8. Third-Party Links & Services",
    summary:
      "Our responsibility for content we don't control.",
    tone: "blue",
    content: [
      "This website may contain links to third-party websites, services, or resources — such as the school's official Facebook page, Google authentication, or external educational resources.",
      "• We do not endorse, control, or take responsibility for the content, privacy practices, or terms of service of any third-party site.",
      "• You access third-party websites at your own risk, and we recommend reviewing their policies before sharing personal information.",
      "• Where third-party services are integrated (such as Google Sign-In for authentication), their respective terms also apply to your use of those features.",
      "• We are not responsible for any damage, loss, or dispute arising from your interactions with third-party sites or services.",
    ],
  },
  {
    id: "limitation-of-liability",
    icon: Scale,
    title: "9. Limitation of Liability",
    summary:
      "The extent of the school's legal responsibility.",
    tone: "amber",
    content: [
      "To the maximum extent permitted by applicable law, Netrokona Collectorate School and its administrators, teachers, staff, and affiliates shall not be liable for:",
      "• Any indirect, incidental, special, consequential, or punitive damages arising from your use of the website.",
      "• Loss of data, revenue, profits, or goodwill resulting from use or inability to use the service.",
      "• Errors, omissions, interruptions, or delays in service caused by factors beyond our reasonable control (including power outages, internet disruptions, or cyber attacks).",
      "• Unauthorized access to or alteration of your transmissions or data, despite our security measures.",
      "• Actions or content of third parties accessed through links on our website.",
      "In no event shall our total liability to you exceed the amount, if any, you have paid to the school for use of the platform in the twelve (12) months preceding the claim.",
      "This limitation applies regardless of the legal theory on which the claim is based, and it survives the termination of these Terms.",
    ],
  },
  {
    id: "indemnification",
    icon: GavelIcon,
    title: "10. Indemnification",
    summary:
      "Your obligation to hold the school harmless in certain cases.",
    tone: "rose",
    content: [
      "You agree to indemnify, defend, and hold harmless Netrokona Collectorate School, its administrators, employees, and affiliates from any claims, liabilities, damages, losses, or expenses (including reasonable legal fees) arising from:",
      "• Your violation of these Terms of Service.",
      "• Your violation of any applicable law or the rights of any third party.",
      "• Any content you submit, post, or transmit through the website.",
      "• Any misuse of your account credentials.",
      "This indemnification obligation survives the termination of your account and these Terms.",
    ],
  },
  {
    id: "governing-law",
    icon: MapPin,
    title: "11. Governing Law & Jurisdiction",
    summary:
      "Which legal system governs these terms and where disputes are resolved.",
    tone: "amber",
    content: [
      "These Terms of Service shall be governed by and construed in accordance with the laws of the People's Republic of Bangladesh.",
      "• Any dispute arising from or relating to these Terms or your use of the website shall be subject to the exclusive jurisdiction of the courts of Netrokona District, Mymensingh Division.",
      "• Before pursuing formal legal action, both parties agree to first attempt to resolve the dispute through good-faith communication with the school administration.",
      "• Where applicable, disputes shall be adjudicated in accordance with the Bangladesh Digital Security Act, the Bangladesh Information and Communication Technology Act, and other relevant educational legislation.",
      "If any provision of these Terms is held to be invalid or unenforceable, the remaining provisions shall remain in full force and effect.",
    ],
  },
  {
    id: "changes-to-terms",
    icon: RefreshCw,
    title: "12. Changes to Terms",
    summary:
      "How updates are communicated and what they mean for you.",
    tone: "blue",
    content: [
      "We reserve the right to update, modify, or replace these Terms of Service at any time. Changes become effective immediately upon posting on this page.",
      "• The 'Last Updated' date at the top of this page reflects the most recent revision.",
      "• Material changes will be announced on the school notice board and by email to registered users.",
      "• Continued use of the website after any change constitutes your acceptance of the new Terms.",
      "• The current version of these Terms is " + TERMS_VERSION + " and supersedes all prior versions.",
      "• If you disagree with any changes, you may cease using the website and request account deletion at any time.",
    ],
  },
  {
    id: "contact",
    icon: Mail,
    title: "13. Contact Us",
    summary:
      "Who to reach for any legal or terms-related question.",
    tone: "amber",
    content: [
      "For any questions, concerns, or formal notices regarding these Terms of Service, please contact the school administration:",
      "• Email — " + SCHOOL.email,
      "• Phone — " + SCHOOL.phone,
      "• Postal address — " + SCHOOL.address,
      "• In-person — Visit the school office during regular office hours (Sunday to Thursday, 9:00 AM – 4:00 PM).",
      "You may also use the 'Contact Us' button in the sidebar to send a message directly through the website.",
      "We are committed to responding to every legal inquiry within 15 business days.",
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

export default function TermsPage() {
  const [fontStep, setFontStep] = useState(2);
  const [activeSection, setActiveSection] = useState<string>(
    "acceptance-of-terms"
  );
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
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-brand-500 to-amber-500 origin-left z-[60]"
        aria-hidden="true"
      />

      <PageHeader
        title="Terms of Service"
        subtitle={`Last updated: ${LAST_UPDATED} · Version ${TERMS_VERSION}`}
        breadcrumbs={[{ label: "Terms" }]}
      />

      {/* ===================================================================
       *  HERO COMMITMENT BANNER
       * =================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pt-12 lg:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-[var(--card)]/90 via-[var(--card)]/70 to-amber-500/[0.04] backdrop-blur-xl border border-[var(--border)] shadow-2xl shadow-black/[0.04] p-7 sm:p-10 lg:p-12"
        >
          {/* Decorations */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-500/[0.10] rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-brand-500/[0.08] rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/60 to-transparent" />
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
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 ring-1 ring-amber-500/20 text-[10px] font-black text-amber-600 uppercase tracking-[0.2em]">
                  <Gavel className="h-3 w-3" strokeWidth={2.5} />
                  Legal Agreement · Binding
                </div>
                <Badge
                  variant="secondary"
                  className="px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] rounded-full ring-1 ring-inset ring-[var(--border)]"
                >
                  {TERMS_VERSION} · {LAST_UPDATED}
                </Badge>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-display leading-[1.1] tracking-tight mb-4">
                Clear terms,{" "}
                <span className="bg-gradient-to-r from-amber-500 via-brand-500 to-amber-500 bg-clip-text text-transparent">
                  honest agreements
                </span>
                .
              </h2>
              <p className="text-[15px] sm:text-base text-[var(--fg-muted)] leading-relaxed font-medium max-w-2xl">
                These Terms of Service explain — in plain language — the
                rules, responsibilities, and mutual commitments that govern
                your use of the{" "}
                <strong className="text-[var(--fg)]">{SCHOOL.name}</strong>{" "}
                website and digital services. No hidden clauses, no dark
                patterns — just a fair framework for our school community.
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-6">
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--card)]/80 hover:bg-[var(--card)] border border-[var(--border)] hover:border-amber-500/40 text-[var(--fg-muted)] hover:text-amber-500 text-[11px] uppercase tracking-[0.14em] font-black transition-all duration-300"
                >
                  <Printer className="h-3.5 w-3.5" strokeWidth={2.5} />
                  Print Terms
                </button>
                <button
                  onClick={copyEmail}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--card)]/80 hover:bg-[var(--card)] border border-[var(--border)] hover:border-amber-500/40 text-[var(--fg-muted)] hover:text-amber-500 text-[11px] uppercase tracking-[0.14em] font-black transition-all duration-300"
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
                  <Clock className="h-3.5 w-3.5 text-amber-500" strokeWidth={2.5} />
                  {minutesRead} min read
                </span>
              </div>
            </div>

            {/* Commitment stats */}
            <div className="grid grid-cols-2 gap-3 w-full lg:w-auto lg:min-w-[280px]">
              {[
                { icon: Gavel, label: "Bangladesh", sub: "Law", tone: "amber" },
                { icon: ShieldCheck, label: "GDPR-Style", sub: "Rights", tone: "emerald" },
                { icon: FileCheck2, label: "13 Clear", sub: "Sections", tone: "brand" },
                { icon: Users, label: "Family", sub: "Friendly", tone: "blue" },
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
          <div className="absolute top-0 -right-24 w-[560px] h-[560px] bg-amber-500/[0.06] rounded-full blur-[120px]" />
          <div className="absolute top-1/3 -left-24 w-[480px] h-[480px] bg-brand-500/[0.05] rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-[520px] h-[520px] bg-blue-500/[0.03] rounded-full blur-3xl" />
        </div>

        {/* ===================================================================
         *  LEFT SIDEBAR — STICKY TOC + CONTROLS
         * =================================================================== */}
        <aside className="lg:col-span-4">
          <div className="sticky top-32 space-y-5">
            {/* TOC Card */}
            <div className="relative p-6 rounded-[2rem] bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] shadow-2xl shadow-black/[0.04] overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-500/[0.08] rounded-full blur-2xl pointer-events-none" />

              <h3 className="relative text-[10px] font-black uppercase tracking-[0.2em] text-[var(--fg-muted)] mb-5 flex items-center gap-2.5">
                <div className="relative w-8 h-8 rounded-lg bg-amber-500/10 ring-1 ring-amber-500/20 text-amber-500 grid place-items-center">
                  <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-white/[0.08] to-transparent pointer-events-none" />
                  <BookOpen className="h-4 w-4 relative" strokeWidth={2.5} />
                </div>
                On This Page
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
                          ? "bg-amber-500/10 text-amber-600 border border-amber-500/25"
                          : "text-[var(--fg-muted)] hover:text-amber-500 hover:bg-amber-500/[0.06] border border-transparent hover:border-amber-500/20"
                      }`}
                    >
                      <span
                        className={`shrink-0 text-[10px] font-black tabular-nums tracking-tighter transition-colors ${
                          isActive
                            ? "text-amber-500"
                            : "text-[var(--fg-muted)]/60 group-hover/nav:text-amber-500/70"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="tracking-tight leading-snug truncate group-hover/nav:translate-x-0.5 transition-transform duration-300">
                        {section.title.replace(/^\d+\.\s*/, "")}
                      </span>
                      {isActive && (
                        <ChevronRight
                          className="h-3 w-3 ml-auto shrink-0 text-amber-500"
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
                  <Type className="h-3.5 w-3.5 text-amber-500" strokeWidth={2.5} />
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
                  className="flex-1 inline-flex items-center justify-center h-9 rounded-lg bg-[var(--bg-soft)]/80 border border-[var(--border)] hover:border-amber-500/40 text-[var(--fg-muted)] hover:text-amber-500 disabled:opacity-30 disabled:pointer-events-none transition-all duration-200"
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
                          ? "h-4 bg-amber-500"
                          : "h-1.5 bg-[var(--fg-muted)] opacity-30"
                      }`}
                    />
                  ))}
                </div>
                <button
                  onClick={() => bumpFont(1)}
                  disabled={fontStep === FONT_STEPS.length - 1}
                  className="flex-1 inline-flex items-center justify-center h-9 rounded-lg bg-[var(--bg-soft)]/80 border border-[var(--border)] hover:border-amber-500/40 text-[var(--fg-muted)] hover:text-amber-500 disabled:opacity-30 disabled:pointer-events-none transition-all duration-200"
                  aria-label="Increase font size"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
              </div>
            </div>

            {/* Need Help CTA */}
            <div className="relative p-6 rounded-[2rem] bg-gradient-to-br from-amber-500 via-amber-600 to-orange-600 text-white shadow-2xl shadow-amber-500/25 overflow-hidden group">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/[0.12] rounded-full blur-3xl group-hover:scale-150 transition-transform duration-[900ms] pointer-events-none" />
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-brand-500/[0.15] rounded-full blur-2xl group-hover:scale-125 transition-transform duration-[900ms] pointer-events-none" />
              <div
                className="absolute inset-0 opacity-[0.08] pointer-events-none"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
                  backgroundSize: "24px 24px",
                }}
              />
              <div className="absolute -bottom-4 -right-2 text-[120px] font-black leading-none text-white/[0.06] select-none pointer-events-none tracking-tighter">
                §
              </div>

              <div className="relative z-10">
                <h4 className="font-bold text-lg mb-2 tracking-tight drop-shadow-sm">
                  Need clarification?
                </h4>
                <p className="text-white/85 text-sm mb-5 leading-relaxed font-medium">
                  If you have any legal or terms-related questions, our
                  administration team is here to help.
                </p>
                <Link href="/contact">
                  <Button
                    variant="outline"
                    className="w-full bg-white/15 backdrop-blur-md border-white/30 text-white hover:bg-white hover:text-amber-600 hover:border-white rounded-xl font-bold ring-1 ring-inset ring-white/25 transition-all duration-300 group/cta"
                  >
                    Contact Us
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
                  <Gavel className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div className="text-[10px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)]">
                  Legal Entity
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
          {/* Intro / Legal Pledge Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative p-8 sm:p-10 rounded-[2.5rem] bg-[var(--card)]/70 backdrop-blur-xl border border-[var(--border)] shadow-2xl shadow-black/[0.04] mb-10 overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/60 to-transparent pointer-events-none" />
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-500/[0.06] rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-4 right-6 text-[120px] font-black leading-none text-[var(--fg)]/[0.025] select-none pointer-events-none tracking-tighter">
              §
            </div>

            <div className="relative">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 ring-1 ring-amber-500/20 text-[10px] font-black text-amber-600 uppercase tracking-[0.2em] mb-4">
                <Sparkles className="h-3 w-3" strokeWidth={2.5} /> Legal
                Agreement
              </div>

              <h2 className="text-3xl lg:text-4xl font-black font-display mb-4 tracking-tight leading-tight">
                Our commitment{" "}
                <span className="bg-gradient-to-r from-amber-500 to-brand-500 bg-clip-text text-transparent">
                  to you
                </span>
                .
              </h2>
              <p
                className="text-[var(--fg-muted)] leading-[1.85] font-medium mb-6"
                style={{ fontSize: `${FONT_STEPS[fontStep]}rem` }}
              >
                Please read these Terms of Service carefully before using the{" "}
                <strong className="text-[var(--fg)]">{SCHOOL.name}</strong>{" "}
                website. By accessing or using our platform — including the
                notice board, admission portal, faculty directory, gallery,
                and administrative dashboard — you enter into a legally binding
                agreement with the school. We've written these terms in clear,
                plain language so every student, guardian, and visitor can
                understand their rights and responsibilities.
              </p>

              {/* Mini stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-6 border-t border-[var(--border)]">
                {[
                  { icon: FileCheck2, value: "13", label: "Sections" },
                  { icon: Gavel, value: "BD", label: "Jurisdiction" },
                  { icon: Clock, value: "15d", label: "Response" },
                  { icon: Award, value: TERMS_VERSION, label: "Version" },
                ].map(({ icon: Icon, value, label }) => (
                  <div
                    key={label}
                    className="text-center px-2 py-2.5 rounded-xl bg-[var(--bg-soft)]/60 backdrop-blur-sm border border-[var(--border)]"
                  >
                    <Icon
                      className="h-3.5 w-3.5 mx-auto mb-1 text-amber-500"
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
              { ring: string; bg: string; text: string; hover: string }
            > = {
              amber: {
                ring: "ring-amber-500/25",
                bg: "bg-amber-500/10",
                text: "text-amber-500",
                hover: "hover:border-amber-500/40",
              },
              blue: {
                ring: "ring-blue-500/25",
                bg: "bg-blue-500/10",
                text: "text-blue-500",
                hover: "hover:border-blue-500/40",
              },
              emerald: {
                ring: "ring-emerald-500/25",
                bg: "bg-emerald-500/10",
                text: "text-emerald-500",
                hover: "hover:border-emerald-500/40",
              },
              rose: {
                ring: "ring-rose-500/25",
                bg: "bg-rose-500/10",
                text: "text-rose-500",
                hover: "hover:border-rose-500/40",
              },
            };
            const tones = toneMap[tone] || toneMap.amber;

            return (
              <motion.div
                key={section.id}
                id={section.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{
                  duration: 0.6,
                  delay: Math.min(index * 0.04, 0.3),
                  ease: EASE,
                }}
                className="scroll-mt-32 relative group"
              >
                <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-amber-500/[0.1] via-transparent to-brand-500/[0.05] opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none" />

                <div
                  className={`relative p-7 sm:p-10 rounded-[2rem] bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] ${tones.hover} hover:shadow-2xl hover:shadow-black/[0.04] transition-all duration-500 overflow-hidden`}
                >
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
                  <div className="absolute -top-16 -right-16 w-40 h-40 bg-amber-500/[0.05] rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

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

                    {/* Body content */}
                    <div
                      className="space-y-3 text-[var(--fg-muted)] leading-[1.85] font-medium sm:pl-16"
                      style={{ fontSize: `${FONT_STEPS[fontStep]}rem` }}
                    >
                      {section.content.map((paragraph, pIdx) => {
                        const isBullet = paragraph.startsWith("•");
                        const isPositiveBullet =
                          isBullet && paragraph.includes("You may:");
                        return (
                          <p
                            key={pIdx}
                            className={
                              isBullet
                                ? "text-[var(--fg-soft)] border-l-2 border-transparent hover:border-amber-500/30 pl-3 transition-colors duration-300"
                                : ""
                            }
                          >
                            {paragraph}
                          </p>
                        );
                      })}
                    </div>
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/0 to-transparent group-hover:via-amber-500/50 transition-all duration-500" />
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
            className="relative p-8 sm:p-10 rounded-[2.5rem] overflow-hidden bg-gradient-to-br from-amber-500/[0.06] via-[var(--card)]/80 to-brand-500/[0.04] backdrop-blur-xl border border-amber-500/20 shadow-2xl shadow-amber-500/[0.06]"
          >
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500/60 to-transparent" />
            <div className="absolute -top-20 -right-20 w-56 h-56 bg-amber-500/[0.08] rounded-full blur-3xl pointer-events-none" />

            <div className="relative flex flex-col sm:flex-row items-start gap-5">
              <div className="relative shrink-0">
                <div className="absolute inset-0 -m-2 bg-amber-500/15 rounded-full blur-xl" />
                <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 text-white grid place-items-center shadow-lg shadow-amber-500/30 ring-2 ring-white/20">
                  <Gavel className="h-7 w-7" strokeWidth={2.5} />
                </div>
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge
                    variant="secondary"
                    className="px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] rounded-full bg-amber-500/10 text-amber-600 ring-1 ring-inset ring-amber-500/20"
                  >
                    <CheckCircle2 className="h-3 w-3 mr-1" strokeWidth={2.5} />
                    Binding & Official
                  </Badge>
                  <span className="text-[10px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] font-mono">
                    {TERMS_VERSION} · {LAST_UPDATED}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black tracking-tight mb-2">
                  These Terms are our binding commitment to you.
                </h3>
                <p className="text-[var(--fg-muted)] text-sm leading-relaxed font-medium">
                  Published and enforced by the school administration of{" "}
                  <strong className="text-[var(--fg)]">
                    {SCHOOL.name}
                  </strong>{" "}
                  under the jurisdiction of Netrokona District, Bangladesh.
                  Should you have any questions or wish to raise a legal
                  concern, we are one message away.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[11px] uppercase tracking-[0.14em] font-black shadow-lg shadow-amber-500/25 transition-all duration-300 group/cta"
                  >
                    Contact Us
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover/cta:translate-x-0.5"
                      strokeWidth={2.5}
                    />
                  </Link>
                  <a
                    href={`mailto:${SCHOOL.email}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--card)]/80 hover:bg-[var(--card)] border border-[var(--border)] hover:border-amber-500/40 text-[var(--fg-muted)] hover:text-amber-500 text-[11px] uppercase tracking-[0.14em] font-black transition-all duration-300"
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
            className="fixed bottom-8 right-8 z-50 w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-600 text-white grid place-items-center shadow-2xl shadow-amber-500/30 hover:shadow-amber-500/50 hover:-translate-y-1 transition-all duration-300 group"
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
