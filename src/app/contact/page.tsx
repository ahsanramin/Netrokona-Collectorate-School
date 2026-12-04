"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

import { useState, useMemo, useEffect, useRef } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { toast } from "sonner";
import {
  MapPin,
  Mail,
  Phone,
  Send,
  Clock,
  MessageSquare,
  CheckCircle2,
  Loader2,
  Facebook,
  ChevronDown,
  AlertCircle,
  User,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Building2,
  BookOpen,
  Info,
  Navigation,
  Copy,
  Landmark,
  Heart,
  Globe,
  Star,
  Compass,
  Users,
  Calendar,
  ExternalLink,
  Zap,
  Award,
  Accessibility,
  Trophy,
  Home,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/* ============================================================
 * CONFIG
 * ============================================================ */

const SCHOOL = {
  name: "Netrokona Collectorate School",
  shortName: "NCS",
  established: 2016,
  eiin: "138346",
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
  facebook:
    "https://www.facebook.com/p/Netrakona-Collectorate-School-100063856718814/",
  address: {
    line1: "Old Collectorate Premises, Moktarpur",
    line2: "Netrokona Sadar (Ward No. 07)",
    line3: "Netrokona, Mymensingh Division, Bangladesh",
  },
  mapQuery: "Netrokona Collectorate School, Netrokona Sadar",
};

const EASE = [0.22, 1, 0.36, 1] as const;

const SUBJECTS = [
  "Admission Inquiry",
  "Academic Information",
  "Result / Certificate",
  "Complaint or Concern",
  "General Feedback",
  "Partnership / Collaboration",
  "Other",
];

/* Office hours: Sunday–Thursday 8:00 AM – 4:00 PM (Bangladesh time) */
const OFFICE_HOURS = {
  start: 8, // 08:00
  end: 16, // 16:00
  days: [0, 1, 2, 3, 4], // Sun–Thu (0 = Sunday)
};

const MAX_MESSAGE = 1000;

/* ============================================================
 * TYPES
 * ============================================================ */

type ContactForm = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

const INITIAL_FORM: ContactForm = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

/* ============================================================
 * HELPERS
 * ============================================================ */

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

function isValidPhone(v: string) {
  return /^(?:\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g, ""));
}

/** Returns whether office is currently open based on Dhaka time */
function useOfficeOpen() {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [statusText, setStatusText] = useState<string>("");

  useEffect(() => {
    const compute = () => {
      // Compute in Dhaka (UTC+6)
      const now = new Date();
      const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
      const dhaka = new Date(utcMs + 6 * 3600000);

      const day = dhaka.getDay();
      const hour = dhaka.getHours() + dhaka.getMinutes() / 60;

      const openToday = OFFICE_HOURS.days.includes(day);
      const withinHours =
        hour >= OFFICE_HOURS.start && hour < OFFICE_HOURS.end;
      const open = openToday && withinHours;

      setIsOpen(open);

      if (open) {
        setStatusText("Open now — closing at 4:00 PM");
      } else if (openToday && hour < OFFICE_HOURS.start) {
        setStatusText("Opens today at 8:00 AM");
      } else {
        setStatusText("Closed — reopens Sunday at 8:00 AM");
      }
    };

    compute();
    const timer = setInterval(compute, 60_000);
    return () => clearInterval(timer);
  }, []);

  return { isOpen, statusText };
}

/* ============================================================
 * QUICK CONTACT METHODS (top band)
 * ============================================================ */

const QUICK_METHODS = [
  {
    icon: Phone,
    label: "Call the Office",
    value: SCHOOL.phone,
    hint: "Direct line to administration",
    href: `tel:${SCHOOL.phone.replace(/\s/g, "")}`,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    ring: "ring-emerald-500/20",
    glow: "from-emerald-500/25",
  },
  {
    icon: Mail,
    label: "Email Us",
    value: SCHOOL.email,
    hint: "Response within 24 hours",
    href: `mailto:${SCHOOL.email}`,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    ring: "ring-blue-500/20",
    glow: "from-blue-500/25",
  },
  {
    icon: MapPin,
    label: "Visit the Campus",
    value: "Netrokona Sadar, Ward 07",
    hint: "Old Collectorate premises",
    href: `https://maps.google.com/?q=${encodeURIComponent(SCHOOL.mapQuery)}`,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    ring: "ring-amber-500/20",
    glow: "from-amber-500/25",
    external: true,
  },
  {
    icon: Facebook,
    label: "Follow Us",
    value: "Official Facebook Page",
    hint: "Latest notices & updates",
    href: SCHOOL.facebook,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    ring: "ring-purple-500/20",
    glow: "from-purple-500/25",
    external: true,
  },
];

/* ============================================================
 * FAQ ITEMS
 * ============================================================ */

const FAQS = [
  {
    q: "Where exactly is the school located?",
    a: `Netrokona Collectorate School sits on the historic old Collectorate grounds in Moktarpur, Netrokona Sadar (Ward No. 07), within Mymensingh Division. Please use the map below for precise directions.`,
  },
  {
    q: "What are the office hours?",
    a: "Our administration office is open Sunday through Thursday, 8:00 AM to 4:00 PM. We are closed on Friday and Saturday, as well as on government holidays.",
  },
  {
    q: "How quickly will I get a reply to my message?",
    a: "We typically respond within 24 business hours. For urgent matters, please call the office directly at +880 1793-716822.",
  },
  {
    q: "Is there a fee to submit an inquiry?",
    a: `No — our contact form is completely free. ${SCHOOL.shortName} is a public school run by the District Administration, and all communication with the school is free of charge.`,
  },
  {
    q: "Can I visit without prior appointment?",
    a: "You're welcome to visit the campus during office hours. For meetings with the Principal or specific teachers, we recommend calling ahead so we can arrange a convenient time.",
  },
  {
    q: "How do I reach the school by public transport?",
    a: "From Netrokona bus terminal, take a short rickshaw or CNG ride to the old Collectorate premises. The school's main gate is wheelchair-accessible with dedicated parking.",
  },
];

/* ============================================================
 * FAQ ITEM COMPONENT
 * ============================================================ */

function FaqRow({
  q,
  a,
  open,
  onToggle,
}: {
  q: string;
  a: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border-b border-[var(--border)] last:border-b-0 group">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-4 py-4 text-left"
      >
        <span className="text-sm sm:text-base font-bold text-[var(--fg)] group-hover:text-brand-500 transition-colors tracking-tight">
          {q}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--fg-muted)] transition-transform duration-300 ${
            open ? "rotate-180 text-brand-500" : ""
          }`}
          strokeWidth={2.5}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="text-[13px] text-[var(--fg-muted)] font-medium leading-relaxed pb-4 pr-8">
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================
 * FIELD ERROR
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
          className="flex items-center gap-1.5 text-[11px] font-semibold text-red-500 overflow-hidden ml-1"
        >
          <AlertCircle className="h-3 w-3 shrink-0" strokeWidth={2.5} />
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/* ============================================================
 * MAIN PAGE
 * ============================================================ */

export default function ContactPage() {
  const [form, setForm] = useState<ContactForm>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);

  const formRef = useRef<HTMLDivElement>(null);
  const { isOpen, statusText } = useOfficeOpen();

  const messageLength = form.message.length;

  /* ------------------ Validation ------------------ */
  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!form.name.trim() || form.name.trim().length < 2)
      e.name = "Please enter your name";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!isValidEmail(form.email))
      e.email = "Please enter a valid email address";
    if (form.phone.trim() && !isValidPhone(form.phone))
      e.phone = "Enter a valid BD phone number (e.g., 017XXXXXXXX)";
    if (!form.subject) e.subject = "Please select a subject";
    if (!form.message.trim()) e.message = "Please write your message";
    else if (form.message.trim().length < 10)
      e.message = "Please write at least 10 characters";
    return e;
  }, [form]);

  const showError = (key: string) =>
    (touched[key] || submitAttempted) && errors[key];

  const touch = (key: string) =>
    setTouched((prev) => ({ ...prev, [key]: true }));

  /* ------------------ Submit ------------------ */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitAttempted(true);

    if (Object.keys(errors).length > 0) {
      toast.error("Please correct the highlighted fields");
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    setLoading(true);
    try {
      await api.post("/api/contacts", form);
      toast.success("Message sent! We'll get back to you soon.");
      setSubmitted(true);
      setForm(INITIAL_FORM);
      setTouched({});
      setSubmitAttempted(false);

      // Scroll to top to see success card
      setTimeout(
        () =>
          window.scrollTo({
            top: formRef.current?.offsetTop
              ? formRef.current.offsetTop - 100
              : 0,
            behavior: "smooth",
          }),
        100
      );
    } catch (err: any) {
      toast.error(
        err?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  /* ------------------ Copy email/phone ------------------ */
  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy");
    }
  };

  /* ------------------ Reset success ------------------ */
  const resetForm = () => {
    setSubmitted(false);
    setForm(INITIAL_FORM);
    setTouched({});
    setSubmitAttempted(false);
  };

  /* ============================================================
   * RENDER
   * ============================================================ */

  return (
    <>
      <PageHeader
        title="Contact Us"
        subtitle={`We'd love to hear from you. Reach the ${SCHOOL.shortName} family through any of the channels below.`}
        breadcrumbs={[{ label: "Contact" }]}
      />

      {/* ============================================================ */}
      {/* TRUST BAND                                                    */}
      {/* ============================================================ */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pt-8 lg:pt-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              icon: Landmark,
              title: "Govt. Operated",
              sub: "District Administration",
              color: "text-blue-500",
              bg: "bg-blue-500/10",
              ring: "ring-blue-500/20",
            },
            {
              icon: ShieldCheck,
              title: "EIIN 138346",
              sub: "Registered Institution",
              color: "text-emerald-500",
              bg: "bg-emerald-500/10",
              ring: "ring-emerald-500/20",
            },
            {
              icon: Accessibility,
              title: "Inclusive Campus",
              sub: "Wheelchair accessible",
              color: "text-amber-500",
              bg: "bg-amber-500/10",
              ring: "ring-amber-500/20",
            },
            {
              icon: Clock,
              title: "24hr Response",
              sub: "On every message",
              color: "text-rose-500",
              bg: "bg-rose-500/10",
              ring: "ring-rose-500/20",
            },
          ].map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.5, ease: EASE }}
              whileHover={{ y: -3 }}
              className="relative flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-3 sm:p-4 hover:border-brand-500/30 transition-colors group"
            >
              <div
                className={`p-2 rounded-xl ${t.bg} ring-1 ${t.ring} ${t.color} group-hover:scale-110 transition-transform duration-300 shrink-0`}
              >
                <t.icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.5} />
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

      {/* ============================================================ */}
      {/* MAIN GRID                                                     */}
      {/* ============================================================ */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 py-12 lg:py-20 grid lg:grid-cols-12 gap-10 lg:gap-16 overflow-hidden">
        {/* Ambient background layers */}
        <div className="absolute inset-0 -z-20 pointer-events-none overflow-hidden">
          <div className="absolute top-0 -right-24 w-[300px] sm:w-[600px] h-[300px] sm:h-[600px] bg-brand-500/[0.06] rounded-full blur-3xl" />
          <div className="absolute bottom-0 -left-24 w-[250px] sm:w-[520px] h-[250px] sm:h-[520px] bg-blue-500/[0.05] rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] sm:w-[800px] h-[400px] sm:h-[800px] bg-amber-500/[0.03] rounded-full blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
              backgroundSize: "28px 28px",
            }}
          />
        </div>

        {/* ============================================================ */}
        {/* LEFT COLUMN — INFO                                            */}
        {/* ============================================================ */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="lg:col-span-5 flex flex-col justify-start"
        >
          {/* Intro badge + heading */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] font-black text-[var(--primary)] uppercase tracking-[0.2em] mb-6 w-max">
            <MessageSquare className="h-3.5 w-3.5" strokeWidth={2.5} />
            Get in Touch
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-display leading-[1.05] mb-6 tracking-tight">
            Let's start a{" "}
            <span className="gradient-text">conversation.</span>
          </h2>

          <p className="text-[var(--fg-muted)] text-base sm:text-lg mb-8 leading-relaxed font-medium">
            Whether you're a parent, a prospective student, an alumnus, or a
            community partner — we're here to help. Reach out through any of
            the channels below, or use the form.
          </p>

          {/* Office hours chip */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className={`relative mb-6 rounded-2xl border p-4 overflow-hidden transition-colors ${
              isOpen
                ? "border-emerald-500/30 bg-emerald-500/[0.04]"
                : "border-[var(--border)] bg-[var(--card)]/60"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`relative shrink-0 w-10 h-10 rounded-xl grid place-items-center ${
                  isOpen
                    ? "bg-emerald-500/10 ring-1 ring-emerald-500/20 text-emerald-500"
                    : "bg-[var(--bg-soft)] ring-1 ring-[var(--border)] text-[var(--fg-muted)]"
                }`}
              >
                <Clock className="h-5 w-5" strokeWidth={2.5} />
                {isOpen && (
                  <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 shadow-md shadow-emerald-500/40">
                    <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-60" />
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] uppercase tracking-[0.2em] font-black text-[var(--fg-muted)]">
                  Office Hours
                </p>
                <p className="text-sm font-bold text-[var(--fg)] mt-0.5">
                  Sun – Thu · 8:00 AM – 4:00 PM
                </p>
                <p
                  className={`text-[11px] font-bold mt-0.5 inline-flex items-center gap-1.5 ${
                    isOpen ? "text-emerald-600" : "text-[var(--fg-muted)]"
                  }`}
                >
                  <span
                    className={`inline-block w-1.5 h-1.5 rounded-full ${
                      isOpen ? "bg-emerald-500" : "bg-[var(--fg-muted)]"
                    }`}
                  />
                  {statusText}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Contact methods */}
          <div className="space-y-3">
            {[
              {
                icon: MapPin,
                label: "Visit Campus",
                value: SCHOOL.address.line1,
                sub: SCHOOL.address.line3,
                href: `https://maps.google.com/?q=${encodeURIComponent(
                  SCHOOL.mapQuery
                )}`,
                external: true,
                action: "Directions",
                actionIcon: Navigation,
              },
              {
                icon: Mail,
                label: "Email",
                value: SCHOOL.email,
                href: `mailto:${SCHOOL.email}`,
                action: "Copy",
                actionIcon: Copy,
                onAction: () => copyText(SCHOOL.email, "Email"),
              },
              {
                icon: Phone,
                label: "Phone",
                value: SCHOOL.phone,
                href: `tel:${SCHOOL.phone.replace(/\s/g, "")}`,
                action: "Copy",
                actionIcon: Copy,
                onAction: () => copyText(SCHOOL.phone, "Phone"),
              },
              {
                icon: Facebook,
                label: "Facebook",
                value: "Official School Page",
                href: SCHOOL.facebook,
                external: true,
                action: "Visit",
                actionIcon: ExternalLink,
              },
            ].map((c, i) => {
              const Icon = c.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.08, duration: 0.5 }}
                  className="relative rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)]/40 hover:bg-[var(--bg-soft)] hover:shadow-lg hover:shadow-[var(--primary)]/5 transition-all duration-300 group overflow-hidden"
                >
                  <a
                    href={c.href}
                    target={c.external ? "_blank" : undefined}
                    rel={c.external ? "noopener noreferrer" : undefined}
                    className="flex items-center gap-4 p-4"
                  >
                    <div className="shrink-0 w-11 h-11 rounded-xl gradient-brand grid place-items-center text-white shadow-lg group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
                      <Icon className="h-5 w-5" strokeWidth={2.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--fg-muted)] mb-0.5">
                        {c.label}
                      </p>
                      <p className="font-semibold text-[var(--fg)] text-sm truncate group-hover:text-[var(--primary)] transition-colors">
                        {c.value}
                      </p>
                      {c.sub && (
                        <p className="text-[11px] text-[var(--fg-muted)] truncate mt-0.5 font-medium">
                          {c.sub}
                        </p>
                      )}
                    </div>
                  </a>

                  {/* Action button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      if (c.onAction) c.onAction();
                      else
                        window.open(
                          c.href,
                          c.external ? "_blank" : "_self"
                        );
                    }}
                    className="absolute top-3 right-3 sm:top-1/2 sm:-translate-y-1/2 sm:right-3 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] font-black uppercase tracking-wider text-[var(--fg-muted)] hover:border-brand-500/40 hover:text-brand-500 transition-all duration-300"
                  >
                    <c.actionIcon className="h-3 w-3" strokeWidth={2.5} />
                    <span className="hidden sm:inline">{c.action}</span>
                  </button>
                </motion.div>
              );
            })}
          </div>

          {/* Response time note */}
          <div className="mt-6 relative rounded-2xl border border-[var(--border)] bg-[var(--bg-soft)]/60 backdrop-blur-md p-4 overflow-hidden">
            <div className="absolute -top-8 -right-8 w-24 h-24 bg-emerald-500/[0.08] rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-start gap-3">
              <div className="shrink-0 p-2 rounded-xl bg-emerald-500/10 ring-1 ring-emerald-500/20 text-emerald-500">
                <Zap className="h-4 w-4" strokeWidth={2.5} />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--fg)] tracking-tight">
                  Fast Response Guarantee
                </p>
                <p className="text-[11px] text-[var(--fg-muted)] font-medium mt-0.5 leading-relaxed">
                  Every message reaches our administration within minutes.
                  During office hours we typically reply in 2–4 hours.
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ============================================================ */}
        {/* RIGHT COLUMN — FORM                                           */}
        {/* ============================================================ */}
        <motion.div
          ref={formRef as any}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
          className="lg:col-span-7"
        >
          <AnimatePresence mode="wait">
            {submitted ? (
              /* ========= SUCCESS CARD ========= */
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="relative rounded-[2.5rem] bg-[var(--card)]/80 backdrop-blur-xl border border-[var(--border)] shadow-2xl shadow-black/5 p-8 sm:p-12 overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-emerald-500 via-brand-500 to-emerald-500" />
                <div className="absolute -top-20 -right-20 w-64 h-64 bg-emerald-500/[0.08] rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-teal-500/[0.08] rounded-full blur-3xl pointer-events-none" />

                <div className="relative text-center">
                  <motion.div
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{
                      delay: 0.15,
                      type: "spring",
                      stiffness: 200,
                      damping: 15,
                    }}
                    className="relative inline-flex mb-6"
                  >
                    <div className="absolute inset-0 -m-3 bg-emerald-500/25 rounded-full blur-2xl" />
                    <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-500/10 ring-2 ring-emerald-500/30 grid place-items-center shadow-lg shadow-emerald-500/15">
                      <CheckCircle2
                        className="h-10 w-10 text-emerald-500"
                        strokeWidth={2.5}
                      />
                    </div>
                  </motion.div>

                  <h2 className="text-2xl sm:text-3xl font-black font-display tracking-tight mb-3">
                    Message <span className="gradient-text">Received!</span>
                  </h2>
                  <p className="text-sm sm:text-base text-[var(--fg-muted)] max-w-md mx-auto leading-relaxed font-medium mb-8">
                    Thank you for reaching out to{" "}
                    <strong className="text-[var(--fg)]">{SCHOOL.name}</strong>.
                    Our team will respond within 24 business hours.
                  </p>

                  {/* Next steps */}
                  <div className="grid sm:grid-cols-3 gap-3 mb-8 text-left">
                    {[
                      {
                        icon: Mail,
                        title: "Check your inbox",
                        desc: "We'll reply by email.",
                      },
                      {
                        icon: Phone,
                        title: "Or call us",
                        desc: SCHOOL.phone,
                      },
                      {
                        icon: Clock,
                        title: "24 hour window",
                        desc: "Typical response time.",
                      },
                    ].map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.35 + i * 0.1 }}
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
                      onClick={resetForm}
                      variant="outline"
                      size="lg"
                      className="rounded-xl h-12 sm:h-14"
                    >
                      Send Another Message
                    </Button>
                    <Button
                      onClick={() =>
                        (window.location.href = "/")
                      }
                      size="lg"
                      className="gradient-brand shadow-glow rounded-xl h-12 sm:h-14 group"
                    >
                      <Home className="mr-2 h-4 w-4" />
                      Back to Home
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ) : (
              /* ========= FORM ========= */
              <motion.form
                key="form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: EASE }}
                onSubmit={handleSubmit}
                noValidate
                className="relative rounded-[2.5rem] bg-[var(--card)]/80 backdrop-blur-xl border border-[var(--border)] shadow-2xl shadow-black/5 p-6 sm:p-10 overflow-hidden"
              >
                {/* Top accent gradient */}
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-brand-500 via-[var(--primary)] to-amber-500" />

                {/* Form heading */}
                <div className="mb-8">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-500/10 text-brand-500 text-[10px] font-black uppercase tracking-[0.18em] ring-1 ring-brand-500/20">
                      <Sparkles className="h-3 w-3" /> Send a Message
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-black uppercase tracking-[0.18em] ring-1 ring-emerald-500/20">
                      <ShieldCheck className="h-3 w-3" /> Secure
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black font-display tracking-tight mb-2">
                    How Can We <span className="gradient-text">Help?</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--fg-muted)] font-medium leading-relaxed">
                    Fill out the form below and we'll get back to you within 24
                    hours. Fields marked{" "}
                    <span className="text-red-500 font-bold">*</span> are
                    required.
                  </p>
                </div>

                <div className="space-y-5">
                  {/* Name + Email */}
                  <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">
                    <div
                      className="space-y-1.5"
                      id="field-name"
                    >
                      <label className="text-[11px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] ml-1 flex items-center gap-1.5">
                        <User className="h-3 w-3" strokeWidth={2.5} />
                        Your Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        placeholder="e.g. Ayesha Rahman"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        onBlur={() => touch("name")}
                        className={`bg-[var(--bg-soft)] border h-12 text-sm transition-colors ${
                          showError("name")
                            ? "border-red-500/40 focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
                            : "border-transparent focus:bg-[var(--bg)] focus:border-[var(--primary)]/40 focus:ring-2 focus:ring-brand-500/10"
                        }`}
                      />
                      <FieldError message={showError("name")} />
                    </div>

                    <div
                      className="space-y-1.5"
                      id="field-email"
                    >
                      <label className="text-[11px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] ml-1 flex items-center gap-1.5">
                        <Mail className="h-3 w-3" strokeWidth={2.5} />
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        onBlur={() => touch("email")}
                        className={`bg-[var(--bg-soft)] border h-12 text-sm transition-colors ${
                          showError("email")
                            ? "border-red-500/40 focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
                            : "border-transparent focus:bg-[var(--bg)] focus:border-[var(--primary)]/40 focus:ring-2 focus:ring-brand-500/10"
                        }`}
                      />
                      <FieldError message={showError("email")} />
                    </div>
                  </div>

                  {/* Phone + Subject */}
                  <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">
                    <div
                      className="space-y-1.5"
                      id="field-phone"
                    >
                      <label className="text-[11px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] ml-1 flex items-center gap-1.5">
                        <Phone className="h-3 w-3" strokeWidth={2.5} />
                        Phone Number{" "}
                        <span className="text-[10px] font-bold text-[var(--fg-muted)]/70 normal-case tracking-normal">
                          (optional)
                        </span>
                      </label>
                      <Input
                        placeholder="+880 1XXX-XXXXXX"
                        value={form.phone}
                        onChange={(e) =>
                          setForm({ ...form, phone: e.target.value })
                        }
                        onBlur={() => touch("phone")}
                        inputMode="tel"
                        className={`bg-[var(--bg-soft)] border h-12 text-sm transition-colors ${
                          showError("phone")
                            ? "border-red-500/40 focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
                            : "border-transparent focus:bg-[var(--bg)] focus:border-[var(--primary)]/40 focus:ring-2 focus:ring-brand-500/10"
                        }`}
                      />
                      <FieldError message={showError("phone")} />
                    </div>

                    <div
                      className="space-y-1.5"
                      id="field-subject"
                    >
                      <label className="text-[11px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] ml-1 flex items-center gap-1.5">
                        <BookOpen className="h-3 w-3" strokeWidth={2.5} />
                        Subject <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <select
                          value={form.subject}
                          onChange={(e) =>
                            setForm({ ...form, subject: e.target.value })
                          }
                          onBlur={() => touch("subject")}
                          className={`appearance-none w-full h-12 pl-4 pr-10 rounded-md text-sm font-medium bg-[var(--bg-soft)] border transition-colors focus:outline-none focus:ring-2 ${
                            showError("subject")
                              ? "border-red-500/40 focus:border-red-500 focus:ring-red-500/10 text-[var(--fg)]"
                              : "border-transparent focus:bg-[var(--bg)] focus:border-[var(--primary)]/40 focus:ring-brand-500/10 text-[var(--fg)] cursor-pointer"
                          }`}
                        >
                          <option value="">Select a subject…</option>
                          {SUBJECTS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none" />
                      </div>
                      <FieldError message={showError("subject")} />
                    </div>
                  </div>

                  {/* Message */}
                  <div
                    className="space-y-1.5"
                    id="field-message"
                  >
                    <div className="flex items-center justify-between ml-1">
                      <label className="text-[11px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] flex items-center gap-1.5">
                        <MessageSquare className="h-3 w-3" strokeWidth={2.5} />
                        Your Message <span className="text-red-500">*</span>
                      </label>
                      <span
                        className={`text-[10px] font-bold tabular-nums transition-colors ${
                          messageLength > MAX_MESSAGE * 0.9
                            ? "text-amber-500"
                            : "text-[var(--fg-muted)]/70"
                        }`}
                      >
                        {messageLength} / {MAX_MESSAGE}
                      </span>
                    </div>
                    <Textarea
                      placeholder="Tell us how we can help you…"
                      value={form.message}
                      onChange={(e) => {
                        if (e.target.value.length <= MAX_MESSAGE) {
                          setForm({ ...form, message: e.target.value });
                        }
                      }}
                      onBlur={() => touch("message")}
                      rows={6}
                      maxLength={MAX_MESSAGE}
                      className={`bg-[var(--bg-soft)] border resize-none text-sm transition-colors ${
                        showError("message")
                          ? "border-red-500/40 focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
                          : "border-transparent focus:bg-[var(--bg)] focus:border-[var(--primary)]/40 focus:ring-2 focus:ring-brand-500/10"
                      }`}
                    />
                    <FieldError message={showError("message")} />
                  </div>

                  {/* Submit */}
                  <Button
                    type="submit"
                    loading={loading}
                    size="lg"
                    className="relative w-full h-14 text-base font-bold rounded-xl mt-2 gradient-brand shadow-glow hover:scale-[1.01] transition-all duration-300 overflow-hidden group"
                  >
                    <span className="relative z-10 inline-flex items-center justify-center">
                      {loading ? (
                        <>
                          <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                          Sending…
                        </>
                      ) : (
                        <>
                          <Send className="h-5 w-5 mr-2 group-hover:translate-x-1 transition-transform duration-300" />
                          Send Message
                        </>
                      )}
                    </span>
                    <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                  </Button>

                  {/* Trust note */}
                  <p className="text-center text-[11px] font-medium text-[var(--fg-muted)] leading-relaxed pt-2">
                    <ShieldCheck className="h-3 w-3 inline mr-1 text-emerald-500" />
                    Your information is kept strictly confidential. We never
                    share your data with third parties.
                  </p>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* FAQ card below form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
            className="mt-6 relative rounded-[2rem] bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] p-6 sm:p-8 overflow-hidden"
          >
            <div className="absolute -top-16 -right-16 w-48 h-48 bg-amber-500/[0.06] rounded-full blur-3xl pointer-events-none" />

            <div className="relative flex items-center gap-3 mb-4">
              <div className="shrink-0 p-2.5 rounded-xl bg-amber-500/10 ring-1 ring-amber-500/20 text-amber-500">
                <HelpCircle className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight">
                  Frequently Asked Questions
                </h3>
                <p className="text-[11px] text-[var(--fg-muted)] font-medium">
                  Quick answers to common questions
                </p>
              </div>
            </div>

            <div className="relative">
              {FAQS.map((f, i) => (
                <FaqRow
                  key={i}
                  q={f.q}
                  a={f.a}
                  open={openFaq === i}
                  onToggle={() => setOpenFaq(openFaq === i ? null : i)}
                />
              ))}
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* ============================================================ */}
      {/* MAP EMBED                                                     */}
      {/* ============================================================ */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pb-12 lg:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative rounded-[2.5rem] overflow-hidden border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md"
        >
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/40 to-transparent z-10" />

          <div className="grid lg:grid-cols-[1.3fr_1fr]">
            {/* Map iframe */}
            <div className="relative min-h-[320px] lg:min-h-[420px] bg-[var(--bg-soft)]">
              <iframe
                title="Netrokona Collectorate School — Location"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(
                  SCHOOL.mapQuery
                )}&output=embed`}
                className="absolute inset-0 w-full h-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>

            {/* Info panel */}
            <div className="relative p-8 lg:p-12 flex flex-col justify-center">
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />

              <div className="relative">
                <Badge
                  variant="brand"
                  className="mb-4 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] rounded-full shadow-lg shadow-brand-500/20 backdrop-blur-md"
                >
                  <Navigation className="h-3.5 w-3.5 mr-2" />
                  Find Us
                </Badge>

                <h3 className="text-2xl lg:text-3xl font-black font-display tracking-tight mb-4">
                  Our <span className="gradient-text">Campus</span>
                </h3>

                <div className="space-y-3 mb-6">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-brand-500 shrink-0 mt-1" />
                    <div>
                      <p className="text-sm font-bold text-[var(--fg)]">
                        {SCHOOL.address.line1}
                      </p>
                      <p className="text-sm text-[var(--fg-muted)] font-medium mt-0.5">
                        {SCHOOL.address.line2}
                      </p>
                      <p className="text-sm text-[var(--fg-muted)] font-medium mt-0.5">
                        {SCHOOL.address.line3}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pt-3 border-t border-[var(--border)]">
                    <Clock className="h-4 w-4 text-brand-500 shrink-0" />
                    <p className="text-sm text-[var(--fg-muted)] font-medium">
                      Sun – Thu · 8:00 AM – 4:00 PM
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Accessibility className="h-4 w-4 text-brand-500 shrink-0" />
                    <p className="text-sm text-[var(--fg-muted)] font-medium">
                      Wheelchair accessible entrance & parking
                    </p>
                  </div>
                </div>

                <Button
                  onClick={() =>
                    window.open(
                      `https://maps.google.com/?q=${encodeURIComponent(
                        SCHOOL.mapQuery
                      )}`,
                      "_blank"
                    )
                  }
                  size="lg"
                  className="rounded-xl gradient-brand shadow-glow group w-full sm:w-auto"
                >
                  <Navigation className="mr-2 h-4 w-4" />
                  Get Directions
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ============================================================ */}
      {/* SOCIAL / CTA BAND                                             */}
      {/* ============================================================ */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pb-16 lg:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative rounded-[2.5rem] overflow-hidden border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-10 lg:p-16 text-center"
        >
          <div className="absolute inset-0 -z-10">
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-brand-500/[0.08] rounded-full blur-3xl" />
            <div className="absolute -bottom-24 left-1/4 w-[400px] h-[400px] bg-amber-500/[0.06] rounded-full blur-3xl" />
            <div className="absolute -bottom-24 right-1/4 w-[400px] h-[400px] bg-blue-500/[0.06] rounded-full blur-3xl" />
          </div>

          <Badge
            variant="brand"
            className="mb-5 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] rounded-full shadow-lg shadow-brand-500/20 backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 mr-2" /> Stay Connected
          </Badge>

          <h2 className="text-3xl lg:text-4xl font-black font-display tracking-tight mb-4 max-w-2xl mx-auto">
            Never Miss an{" "}
            <span className="gradient-text">Update</span>
          </h2>
          <p className="text-[var(--fg-muted)] text-lg font-medium leading-relaxed max-w-xl mx-auto mb-8">
            Follow the official {SCHOOL.shortName} Facebook page for notices,
            results, admissions, and community moments.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={SCHOOL.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-brand shadow-glow text-white font-bold text-sm group/cta hover:shadow-xl transition-shadow"
            >
              <Facebook className="h-4 w-4" />
              Follow on Facebook
              <ArrowRight className="h-4 w-4 group-hover/cta:translate-x-1 transition-transform" />
            </a>
            <a
              href={`mailto:${SCHOOL.email}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-brand-500/40 text-[var(--fg)] font-bold text-sm transition-colors"
            >
              <Mail className="h-4 w-4" />
              Email the Office
            </a>
          </div>

          {/* Decorative icons */}
          <div className="pointer-events-none absolute inset-0 -z-[1]">
            <Star className="absolute top-10 left-10 h-6 w-6 text-amber-500/20" />
            <Compass className="absolute bottom-12 right-12 h-8 w-8 text-blue-500/20" />
            <Heart className="absolute top-16 right-20 h-6 w-6 text-rose-500/20" />
            <Trophy className="absolute bottom-16 left-24 h-6 w-6 text-emerald-500/20" />
            <Award className="absolute top-24 left-1/3 h-5 w-5 text-purple-500/20" />
          </div>
        </motion.div>
      </section>
    </>
  );
}
