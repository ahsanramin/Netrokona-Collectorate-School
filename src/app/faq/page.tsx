"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

import {
  useEffect,
  useState,
  useMemo,
  useRef,
  useCallback,
} from "react";
import { api, extractArray } from "@/lib/api";
import { PageHeader } from "@/components/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  ChevronDown,
  Search,
  HelpCircle,
  MessageSquare,
  GraduationCap,
  BookOpen,
  Building2,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ArrowUp,
  Copy,
  CheckCircle2,
  ThumbsUp,
  ThumbsDown,
  X,
  RefreshCw,
  AlertCircle,
  Filter,
  Link as LinkIcon,
  Phone,
  Mail,
  MapPin,
  Users,
  Calendar,
  Layers,
  ExternalLink,
  Accessibility,
  Landmark,
  Star,
  Compass,
  Zap,
  Flame,
  TrendingUp,
  Hash,
  Crown,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import Link from "next/link";
import { toast } from "sonner";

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
  address: "Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward 07)",
};

const EASE = [0.22, 1, 0.36, 1] as const;
const FEEDBACK_KEY = "ncs_faq_feedback_v1";

type FeedbackType = "helpful" | "not-helpful";
type FeedbackMap = Record<string, FeedbackType>;

/* ============================================================
 * DEFAULT FAQS — updated for Netrokona Collectorate School
 * (Class VI – X, secondary, since 2016, EIIN 138346)
 * ============================================================ */

const DEFAULT_FAQS = [
  // -------- ADMISSION --------
  {
    _id: "f1",
    category: "Admission",
    question: "How do I apply for admission for the 2027 session?",
    answer:
      "Apply online through our Admission page. Fill out the application form with the student's details, and upload the four required documents (birth certificate, previous school certificate, passport-size photos, and parent's NID). Once submitted, our admissions team will review your application and contact you within 2–3 business days.",
  },
  {
    _id: "f2",
    category: "Admission",
    question: "Which classes does the school offer?",
    answer:
      "Netrokona Collectorate School is a secondary school offering classes from Class VI (6) through Class X (10). We do not currently offer primary classes (below Class VI) or higher-secondary / HSC classes.",
  },
  {
    _id: "f3",
    category: "Admission",
    question: "What is the age requirement for admission?",
    answer:
      "Applicants should typically be between 10 and 18 years old, aligned with the class they are applying for. Students applying for Class VI are generally 11–12 years old, while Class IX applicants are typically 14–15 years old.",
  },
  {
    _id: "f4",
    category: "Admission",
    question: "Are there entrance assessments for admission?",
    answer:
      "Yes, applicants may be called for a brief assessment to determine their readiness and class placement. The school will contact you with the assessment schedule after your application is received and reviewed.",
  },
  {
    _id: "f5",
    category: "Admission",
    question: "What documents do I need to submit?",
    answer:
      "Four documents are required: (1) the student's birth certificate, (2) the previous school's transfer certificate or last report card, (3) recent passport-size photographs, and (4) a copy of the parent's National ID (NID).",
  },

  // -------- ACADEMICS --------
  {
    _id: "f6",
    category: "Academics",
    question: "Which curriculum does the school follow?",
    answer:
      "Netrokona Collectorate School follows the National Curriculum of Bangladesh for the secondary section (Class VI through Class X), as approved by the Ministry of Education.",
  },
  {
    _id: "f7",
    category: "Academics",
    question: "What are the school timings?",
    answer:
      "The school typically operates during morning hours, Sunday through Thursday. Please contact the school office at 01793-716822 for the exact current schedule — timings may vary slightly by class and season.",
  },
  {
    _id: "f8",
    category: "Academics",
    question: "How do you ensure student safety on campus?",
    answer:
      "The school maintains a safe, well-supervised campus on the old Collectorate premises, operated under the District Administration of Netrokona. Teachers and staff supervise students throughout the school day. The campus features a wheelchair-accessible entrance and dedicated parking.",
  },

  // -------- FACILITIES --------
  {
    _id: "f9",
    category: "Facilities",
    question: "How large is the school campus?",
    answer:
      "The school sits on 84.5 decimals of land, including a generous 40.5-decimal playground and over 15,000 square feet of floor space. We operate 14 active classrooms serving more than 600 students with 19 dedicated teachers.",
  },
  {
    _id: "f10",
    category: "Facilities",
    question: "Is the campus wheelchair-accessible?",
    answer:
      "Yes. Netrokona Collectorate School has wheelchair-accessible entrances and a wheelchair-accessible parking lot — the campus is designed to be inclusive for all students, staff, and visitors.",
  },
  {
    _id: "f11",
    category: "Facilities",
    question: "Does the school provide transport?",
    answer:
      "Transport arrangements are managed at the school level. Please contact the school office at 01793-716822 or email netrakonacollectorate2016@gmail.com to inquire about current transportation options in your area.",
  },
  {
    _id: "f12",
    category: "Facilities",
    question: "What clubs and activities are available?",
    answer:
      "The school hosts club activities (including the NCS Language Club), cultural and national observances, and student competitions. The 40.5-decimal playground supports sports, outdoor recreation, and physical education.",
  },

  // -------- GENERAL --------
  {
    _id: "f13",
    category: "General",
    question: "Who governs the school?",
    answer:
      "Netrokona Collectorate School is the only secondary school operated directly by the District Administration of Netrokona. This ensures strong governance, transparency, and community accountability. Our EIIN is 138346.",
  },
  {
    _id: "f14",
    category: "General",
    question: "When was the school established?",
    answer:
      "The school was founded in 2016 on the historic old Collectorate grounds. Today it serves over 600 students with 19 dedicated teachers across 14 classrooms.",
  },
  {
    _id: "f15",
    category: "General",
    question: "How can I contact the school administration?",
    answer:
      "Call 01793-716822, email netrakonacollectorate2016@gmail.com, or visit the campus at Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward 07) during office hours (Sunday–Thursday, 8:00 AM – 4:00 PM).",
  },
  {
    _id: "f16",
    category: "General",
    question: "Where is the school located?",
    answer:
      "The school is located at the Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward No. 07), in Mymensingh Division, Bangladesh. The campus is wheelchair-accessible with dedicated parking.",
  },
];

/* ============================================================
 * CATEGORY META
 * ============================================================ */

const CATEGORY_ICONS: Record<string, any> = {
  All: Sparkles,
  Admission: GraduationCap,
  Academics: BookOpen,
  Facilities: Building2,
  General: ShieldCheck,
};

const CATEGORIES = ["All", "Admission", "Academics", "Facilities", "General"];

const SUGGESTED_SEARCHES = [
  "admission",
  "class 6",
  "class 9",
  "documents",
  "timings",
  "transport",
  "playground",
  "wheelchair",
  "club",
  "contact",
];

/* ============================================================
 * HOOKS
 * ============================================================ */

function useFeedback() {
  const [feedback, setFeedback] = useState<FeedbackMap>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(FEEDBACK_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") setFeedback(parsed);
      }
    } catch {
      /* noop */
    }
  }, []);

  const setOne = useCallback(
    (id: string, value: FeedbackType | null) => {
      setFeedback((prev) => {
        const next = { ...prev };
        if (value === null) delete next[id];
        else next[id] = value;
        try {
          localStorage.setItem(FEEDBACK_KEY, JSON.stringify(next));
        } catch {
          /* noop */
        }
        return next;
      });
    },
    []
  );

  return { feedback, setOne };
}

/* ============================================================
 * MAIN PAGE
 * ============================================================ */

export default function FAQPage() {
  const [faqs, setFaqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const [showBackToTop, setShowBackToTop] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);
  const { feedback, setOne: setFeedback } = useFeedback();

  /* ------------------ scroll progress ------------------ */
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  /* ------------------ back-to-top visibility ------------------ */
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ------------------ keyboard shortcut "/" ------------------ */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      const typing =
        tag === "input" || tag === "textarea" || tag === "select";
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      if (
        e.key === "Escape" &&
        document.activeElement === searchRef.current
      ) {
        setSearch("");
        searchRef.current?.blur();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  /* ------------------ load ------------------ */
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await api.get<any>("/api/content?type=faq&limit=100");
      const dbFaqs = extractArray(r);

      if (dbFaqs.length > 0) {
        const mapped = dbFaqs.map((f: any) => ({
          _id: f._id,
          category: f.subtitle || "General",
          question: f.title,
          answer: f.description,
        }));
        setFaqs(mapped);
      } else {
        setFaqs(DEFAULT_FAQS);
      }
    } catch (err: any) {
      // Fallback to curated defaults so users still get helpful content
      setFaqs(DEFAULT_FAQS);
      setError(null); // soft fallback — don't block the page
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /* ------------------ deep-link anchor on mount ------------------ */
  useEffect(() => {
    if (!faqs.length) return;
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    if (hash.startsWith("#faq-")) {
      const id = hash.replace("#faq-", "");
      setOpenIds((prev) => new Set([...prev, id]));
      setTimeout(() => {
        const el = document.getElementById(`faq-${id}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 250);
    }
  }, [faqs]);

  /* ------------------ dynamic categories from data ------------------ */
  const allCategories = useMemo(() => {
    const set = new Set(CATEGORIES);
    faqs.forEach((f) => {
      if (f.category) set.add(f.category);
    });
    return Array.from(set);
  }, [faqs]);

  /* ------------------ counts per category ------------------ */
  const countsByCategory = useMemo(() => {
    const m: Record<string, number> = { All: faqs.length };
    faqs.forEach((f) => {
      if (f.category) m[f.category] = (m[f.category] || 0) + 1;
    });
    return m;
  }, [faqs]);

  /* ------------------ filtered ------------------ */
  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs.filter((f) => {
      const matchCategory =
        category === "All" ||
        f.category?.toLowerCase() === category.toLowerCase();
      const matchSearch =
        !q ||
        f.question?.toLowerCase().includes(q) ||
        f.answer?.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [faqs, category, search]);

  /* ------------------ toggle ------------------ */
  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      const isOpen = next.has(id);
      if (isOpen) next.delete(id);
      else next.add(id);
      // Update URL hash without navigation
      if (typeof window !== "undefined") {
        const newHash = !isOpen ? `#faq-${id}` : "";
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}${newHash}`
        );
      }
      return next;
    });
  };

  const expandAll = () => {
    setOpenIds(new Set(filteredFaqs.map((f) => f._id)));
  };

  const collapseAll = () => {
    setOpenIds(new Set());
    if (typeof window !== "undefined") {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`
      );
    }
  };

  const resetAll = () => {
    setSearch("");
    setCategory("All");
  };

  /* ------------------ action helpers ------------------ */
  const copyAnswer = async (faq: any) => {
    try {
      await navigator.clipboard.writeText(
        `${faq.question}\n\n${faq.answer}\n\n— ${SCHOOL.name}`
      );
      toast.success("Answer copied to clipboard");
    } catch {
      toast.error("Could not copy answer");
    }
  };

  const emailAnswer = (faq: any) => {
    const subject = encodeURIComponent(`FAQ: ${faq.question}`);
    const body = encodeURIComponent(
      `${faq.question}\n\n${faq.answer}\n\n— ${SCHOOL.name}\n${SCHOOL.phone} · ${SCHOOL.email}`
    );
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const shareAnchor = async (faq: any) => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}${window.location.pathname}#faq-${faq._id}`
        : "";
    if (!url) return;
    if (typeof navigator !== "undefined" && (navigator as any).share) {
      try {
        await (navigator as any).share({
          title: faq.question,
          text: faq.answer,
          url,
        });
        return;
      } catch {
        /* user cancelled */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Direct link copied");
    } catch {
      toast.error("Could not copy link");
    }
  };

  const submitFeedback = (id: string, value: FeedbackType) => {
    const current = feedback[id];
    if (current === value) {
      setFeedback(id, null);
      toast.success("Feedback removed");
      return;
    }
    setFeedback(id, value);
    toast.success(
      value === "helpful"
        ? "Glad this helped!"
        : "Thanks — we'll improve this answer"
    );
  };

  const scrollToTop = () =>
    window.scrollTo({ top: 0, behavior: "smooth" });

  const anyOpen = openIds.size > 0;
  const allOpen =
    filteredFaqs.length > 0 &&
    filteredFaqs.every((f) => openIds.has(f._id));

  const filtersActive = search.trim() !== "" || category !== "All";

  /* ============================================================
   * RENDER
   * ============================================================ */

  return (
    <>
      {/* Scroll progress bar */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[60] bg-gradient-to-r from-brand-500 via-amber-500 to-brand-500 shadow-[0_0_12px_rgba(0,0,0,0.15)]"
      />

      <PageHeader
        title="Frequently Asked Questions"
        subtitle={`Answers to the most common questions about ${SCHOOL.shortName} — admissions, curriculum, campus, and life.`}
        breadcrumbs={[{ label: "FAQ" }]}
      />

      {/* ============================================================ */}
      {/* HERO — search                                                 */}
      {/* ============================================================ */}
      <section className="relative pt-12 sm:pt-20 pb-10 sm:pb-14 overflow-hidden border-b border-[var(--border)]">
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] sm:w-[900px] h-[200px] sm:h-[400px] bg-brand-500/[0.08] blur-[120px] rounded-full" />
          <div className="absolute top-10 left-1/4 w-[200px] sm:w-[400px] h-[150px] sm:h-[300px] bg-amber-500/[0.05] blur-[100px] rounded-full" />
          <div className="absolute bottom-0 right-1/4 w-[200px] sm:w-[400px] h-[150px] sm:h-[300px] bg-blue-500/[0.05] blur-[100px] rounded-full" />
          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
              backgroundSize: "28px 28px",
            }}
          />
        </div>

        <div className="relative max-w-3xl mx-auto px-4 text-center z-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] text-[10px] font-black text-[var(--primary)] uppercase tracking-[0.2em] mb-5">
              <Sparkles className="h-3 w-3" strokeWidth={2.5} />
              Help Center
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-black mb-7 tracking-tight leading-[1.1]">
              How can we <span className="gradient-text">help you?</span>
            </h2>

            <div className="relative group">
              <div className="absolute inset-0 -m-1 rounded-full bg-gradient-to-r from-brand-500/20 via-amber-500/15 to-blue-500/20 opacity-0 group-focus-within:opacity-100 blur-xl transition-opacity duration-500 pointer-events-none" />

              <div className="relative rounded-full shadow-2xl shadow-brand-500/[0.06]">
                <Search
                  className="absolute left-5 sm:left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--fg-muted)] group-focus-within:text-[var(--primary)] transition-colors duration-300 z-10"
                  strokeWidth={2.5}
                />
                <Input
                  ref={searchRef}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search for answers (e.g., 'admission', 'transport', 'class 6')…"
                  className="pl-14 sm:pl-16 pr-20 sm:pr-24 h-14 sm:h-[68px] text-sm sm:text-base rounded-full bg-[var(--card)]/80 backdrop-blur-xl border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] focus:border-[var(--primary)]/50 focus:ring-2 focus:ring-brand-500/15 transition-all duration-300 font-medium"
                />
                {search ? (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 grid place-items-center w-8 h-8 rounded-full hover:bg-[var(--fg)]/[0.06] text-[var(--fg-muted)] transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <kbd className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] font-bold text-[var(--fg-muted)] tabular-nums">
                    /
                  </kbd>
                )}
              </div>
            </div>

            {search && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 text-xs font-bold text-[var(--fg-muted)]"
              >
                <span className="text-[var(--primary)]">
                  {filteredFaqs.length}
                </span>{" "}
                {filteredFaqs.length === 1 ? "result" : "results"} for "
                <span className="text-[var(--fg)]">{search}</span>"
              </motion.p>
            )}
          </motion.div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* STATS BAND                                                    */}
      {/* ============================================================ */}
      {!loading && (
        <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pt-8 lg:pt-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                icon: Hash,
                value: faqs.length,
                label: "Total FAQs",
                sub: "Ready to help",
                color: "text-blue-500",
                bg: "bg-blue-500/10",
                ring: "ring-blue-500/20",
              },
              {
                icon: Layers,
                value: allCategories.length - 1,
                label: "Categories",
                sub: "Well organized",
                color: "text-emerald-500",
                bg: "bg-emerald-500/10",
                ring: "ring-emerald-500/20",
              },
              {
                icon: TrendingUp,
                value:
                  countsByCategory["Admission"] ||
                  countsByCategory["Academics"] ||
                  0,
                label: "Admission FAQs",
                sub: "Getting started",
                color: "text-amber-500",
                bg: "bg-amber-500/10",
                ring: "ring-amber-500/20",
              },
              {
                icon: Accessibility,
                value:
                  countsByCategory["Facilities"] ||
                  countsByCategory["General"] ||
                  0,
                label: "Campus & More",
                sub: "Facilities, general",
                color: "text-rose-500",
                bg: "bg-rose-500/10",
                ring: "ring-rose-500/20",
              },
            ].map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.5, ease: EASE }}
                whileHover={{ y: -4 }}
                className="relative flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-3 sm:p-4 hover:border-brand-500/30 transition-colors group"
              >
                <div
                  className={`p-2.5 rounded-xl ${s.bg} ring-1 ${s.ring} ${s.color} group-hover:scale-110 transition-transform duration-300 shrink-0`}
                >
                  <s.icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <p className="text-xl sm:text-2xl font-black text-[var(--fg)] tabular-nums leading-none">
                    {s.value}
                  </p>
                  <p className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] mt-1 truncate">
                    {s.label}
                  </p>
                  <p className="text-[10px] text-[var(--fg-muted)]/80 font-medium truncate hidden sm:block">
                    {s.sub}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* ============================================================ */}
      {/* MAIN CONTENT                                                  */}
      {/* ============================================================ */}
      <section className="relative max-w-4xl mx-auto px-4 lg:px-8 py-10 lg:py-16 overflow-hidden">
        <div className="absolute inset-0 -z-20 pointer-events-none">
          <div className="absolute top-1/3 -left-24 w-[280px] sm:w-[480px] h-[280px] sm:h-[480px] bg-brand-500/[0.05] rounded-full blur-3xl" />
          <div className="absolute bottom-0 -right-24 w-[280px] sm:w-[480px] h-[280px] sm:h-[480px] bg-blue-500/[0.04] rounded-full blur-3xl" />
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-6">
          {allCategories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat] || HelpCircle;
            const isActive = category === cat;
            const count = countsByCategory[cat] || 0;
            return (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  "relative flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.14em] transition-all duration-300",
                  isActive
                    ? "bg-[var(--primary)] text-white shadow-lg shadow-[var(--primary)]/30 ring-1 ring-inset ring-white/20"
                    : "bg-[var(--card)]/70 backdrop-blur-md border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] hover:border-[var(--primary)]/40 hover:bg-[var(--card)] hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/[0.03]"
                )}
              >
                {isActive && (
                  <span className="pointer-events-none absolute inset-0 -m-0.5 rounded-full bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-60" />
                )}
                <Icon
                  className={cn(
                    "h-3.5 w-3.5 relative transition-colors",
                    isActive ? "text-white" : "text-[var(--fg-muted)]"
                  )}
                  strokeWidth={2.5}
                />
                <span className="relative">{cat}</span>
                <span
                  className={cn(
                    "relative text-[9px] font-black rounded-full px-1.5 py-0.5 tabular-nums",
                    isActive ? "bg-white/25" : "bg-[var(--fg)]/[0.08]"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Toolbar: result count + expand/collapse */}
        {!loading && filteredFaqs.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-5 border-b border-[var(--border)]">
            <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
              <Filter className="h-3 w-3" />
              Showing{" "}
              <span className="text-[var(--fg)]">{filteredFaqs.length}</span> of{" "}
              <span className="text-[var(--fg)]">{faqs.length}</span> questions
            </div>
            <div className="flex items-center gap-2">
              {filtersActive && (
                <button
                  onClick={resetAll}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider text-red-500 hover:bg-red-500/10 transition"
                >
                  <X className="h-3 w-3" /> Clear filters
                </button>
              )}
              <button
                onClick={allOpen ? collapseAll : expandAll}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] font-black uppercase tracking-wider text-[var(--fg-muted)] hover:text-[var(--primary)] hover:border-brand-500/40 transition"
              >
                <ChevronDown
                  className={cn(
                    "h-3 w-3 transition-transform",
                    allOpen && "rotate-180"
                  )}
                  strokeWidth={3}
                />
                {allOpen ? "Collapse all" : "Expand all"}
              </button>
            </div>
          </div>
        )}

        {/* FAQ list */}
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-6 sm:p-7 space-y-3"
              >
                <div className="flex items-center gap-5">
                  <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-2.5 w-16 rounded-full" />
                    <Skeleton className="h-5 w-3/4 rounded-lg" />
                  </div>
                  <Skeleton className="w-8 h-8 rounded-full shrink-0" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative text-center py-24 rounded-[2.5rem] border border-red-500/20 bg-gradient-to-b from-red-500/[0.06] to-transparent backdrop-blur-md overflow-hidden"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="inline-flex w-20 h-20 rounded-2xl bg-red-500/10 ring-1 ring-red-500/20 items-center justify-center mb-6">
              <AlertCircle
                className="h-10 w-10 text-red-500"
                strokeWidth={2.5}
              />
            </div>
            <h3 className="text-xl font-bold text-red-600 mb-2 tracking-tight">
              Could not load FAQs
            </h3>
            <p className="text-sm text-red-500/80 font-medium max-w-md mx-auto mb-6">
              {error}
            </p>
            <Button
              onClick={() => void load()}
              variant="outline"
              className="rounded-xl"
            >
              <RefreshCw className="mr-2 h-4 w-4" /> Try Again
            </Button>
          </motion.div>
        ) : filteredFaqs.length === 0 ? (
          /* Enhanced empty state with suggestions */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="relative text-center py-16 sm:py-24 rounded-[2.5rem] border border-dashed border-[var(--border)] bg-[var(--card)]/50 backdrop-blur-md overflow-hidden"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />

            <div className="relative inline-flex mb-6">
              <div className="absolute inset-0 -m-3 bg-brand-500/10 rounded-full blur-2xl" />
              <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-brand-500/15 to-transparent ring-1 ring-brand-500/20 grid place-items-center">
                <div className="w-16 h-16 rounded-full bg-[var(--bg-soft)] ring-1 ring-[var(--border)] grid place-items-center">
                  <HelpCircle
                    className="h-8 w-8 text-[var(--fg-muted)] opacity-60"
                    strokeWidth={2.5}
                  />
                </div>
              </div>
            </div>

            <h3 className="text-xl font-bold mb-2 tracking-tight">
              No results found
            </h3>
            <p className="text-sm text-[var(--fg-muted)] mb-6 max-w-sm mx-auto font-medium leading-relaxed">
              We couldn't find an answer matching{" "}
              {search && (
                <span className="text-[var(--fg)] font-bold">
                  "{search}"
                </span>
              )}
              . Try a different keyword or browse these popular topics.
            </p>

            {/* Suggested searches */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-6 max-w-md mx-auto px-4">
              {SUGGESTED_SEARCHES.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setSearch(s);
                    setCategory("All");
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--bg-soft)] border border-[var(--border)] text-[11px] font-bold text-[var(--fg-muted)] hover:text-[var(--primary)] hover:border-brand-500/40 transition-all"
                >
                  <Search className="h-3 w-3" /> {s}
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              onClick={resetAll}
              className="rounded-xl font-bold hover:border-[var(--primary)]/40 hover:bg-brand-500/[0.06] hover:text-[var(--primary)] transition-all duration-300"
            >
              <X className="mr-2 h-4 w-4" /> Clear All Filters
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-3.5">
            <AnimatePresence>
              {filteredFaqs.map((faq, index) => {
                const isOpen = openIds.has(faq._id);
                const feedbackValue = feedback[faq._id];
                return (
                  <motion.div
                    key={faq._id}
                    id={`faq-${faq._id}`}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25, ease: EASE }}
                    className={cn(
                      "relative rounded-2xl border overflow-hidden transition-all duration-500 group scroll-mt-24",
                      isOpen
                        ? "bg-[var(--card)] border-[var(--primary)]/50 shadow-xl shadow-brand-500/[0.06]"
                        : "bg-[var(--card)]/70 backdrop-blur-md border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-lg hover:shadow-black/[0.03]"
                    )}
                  >
                    <div
                      className={cn(
                        "absolute top-0 left-0 right-0 h-px transition-opacity duration-500 pointer-events-none",
                        isOpen
                          ? "bg-gradient-to-r from-transparent via-brand-500/60 to-transparent"
                          : "bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
                      )}
                    />

                    {!isOpen && (
                      <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-brand-500/[0.08] via-transparent to-transparent opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none" />
                    )}

                    <div
                      className={cn(
                        "absolute top-2 right-4 text-[80px] font-black leading-none select-none pointer-events-none tracking-tighter transition-opacity duration-500",
                        isOpen
                          ? "text-brand-500/[0.06]"
                          : "text-[var(--fg)]/[0.025] group-hover:text-[var(--fg)]/[0.04]"
                      )}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <button
                      onClick={() => toggle(faq._id)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${faq._id}`}
                      className="relative w-full flex items-center justify-between p-5 sm:p-7 text-left gap-4 z-10"
                    >
                      <div className="flex items-center gap-4 sm:gap-5 min-w-0 flex-1">
                        <div
                          className={cn(
                            "relative shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-xl grid place-items-center transition-all duration-500",
                            isOpen
                              ? "gradient-brand text-white shadow-lg shadow-brand-500/30 scale-110 ring-1 ring-white/20"
                              : "bg-[var(--bg-soft)] text-[var(--fg-muted)] ring-1 ring-inset ring-[var(--border)] group-hover:bg-[var(--primary)]/10 group-hover:text-[var(--primary)] group-hover:ring-[var(--primary)]/20"
                          )}
                        >
                          {isOpen && (
                            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 via-transparent to-transparent pointer-events-none" />
                          )}
                          <HelpCircle
                            className="h-5 w-5 relative"
                            strokeWidth={2.5}
                          />
                        </div>

                        <div className="min-w-0">
                          <span
                            className={cn(
                              "text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em] mb-1.5 block transition-colors",
                              isOpen
                                ? "text-[var(--primary)]"
                                : "text-[var(--fg-muted)]"
                            )}
                          >
                            {faq.category}
                          </span>
                          <span
                            className={cn(
                              "font-bold text-sm sm:text-base lg:text-lg text-[var(--fg)] leading-snug tracking-tight block transition-colors",
                              isOpen
                                ? "text-[var(--fg)]"
                                : "group-hover:text-[var(--primary)]"
                            )}
                          >
                            {faq.question}
                          </span>
                        </div>
                      </div>

                      <div
                        className={cn(
                          "shrink-0 w-9 h-9 rounded-full grid place-items-center transition-all duration-500 ring-1 ring-inset",
                          isOpen
                            ? "bg-[var(--primary)]/10 text-[var(--primary)] ring-[var(--primary)]/20 rotate-180"
                            : "bg-[var(--bg-soft)] text-[var(--fg-muted)] ring-[var(--border)] group-hover:bg-[var(--primary)]/10 group-hover:text-[var(--primary)] group-hover:ring-[var(--primary)]/20"
                        )}
                      >
                        <ChevronDown
                          className="h-4 w-4"
                          strokeWidth={2.5}
                        />
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-answer-${faq._id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: EASE }}
                          className="relative overflow-hidden"
                        >
                          <div className="mx-5 sm:mx-7 h-px bg-gradient-to-r from-transparent via-[var(--border)] to-transparent" />

                          <div className="relative px-5 pb-5 pt-4 sm:px-7 sm:pl-[5.25rem] sm:pb-6">
                            <p className="text-[var(--fg-muted)] leading-relaxed text-[14px] sm:text-[15px] font-medium mb-4">
                              {faq.answer}
                            </p>

                            {/* Action row */}
                            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border)]">
                              {/* Copy */}
                              <button
                                onClick={() => copyAnswer(faq)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] font-black uppercase tracking-wider text-[var(--fg-muted)] hover:text-brand-500 hover:border-brand-500/40 hover:bg-brand-500/5 transition-all"
                              >
                                <Copy className="h-3 w-3" strokeWidth={2.5} />
                                Copy
                              </button>
                              {/* Email */}
                              <button
                                onClick={() => emailAnswer(faq)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] font-black uppercase tracking-wider text-[var(--fg-muted)] hover:text-brand-500 hover:border-brand-500/40 hover:bg-brand-500/5 transition-all"
                              >
                                <Mail className="h-3 w-3" strokeWidth={2.5} />
                                Email
                              </button>
                              {/* Share link */}
                              <button
                                onClick={() => shareAnchor(faq)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] font-black uppercase tracking-wider text-[var(--fg-muted)] hover:text-brand-500 hover:border-brand-500/40 hover:bg-brand-500/5 transition-all"
                              >
                                <LinkIcon
                                  className="h-3 w-3"
                                  strokeWidth={2.5}
                                />
                                Link
                              </button>

                              {/* Feedback */}
                              <div className="ml-auto inline-flex items-center gap-1">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--fg-muted)] mr-1 hidden sm:inline">
                                  Helpful?
                                </span>
                                <button
                                  onClick={() =>
                                    submitFeedback(faq._id, "helpful")
                                  }
                                  aria-label="Helpful"
                                  className={cn(
                                    "grid place-items-center w-7 h-7 rounded-md border transition-all",
                                    feedbackValue === "helpful"
                                      ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-600"
                                      : "bg-[var(--bg-soft)] border-[var(--border)] text-[var(--fg-muted)] hover:border-emerald-500/40 hover:text-emerald-500"
                                  )}
                                >
                                  <ThumbsUp
                                    className="h-3 w-3"
                                    strokeWidth={2.5}
                                  />
                                </button>
                                <button
                                  onClick={() =>
                                    submitFeedback(faq._id, "not-helpful")
                                  }
                                  aria-label="Not helpful"
                                  className={cn(
                                    "grid place-items-center w-7 h-7 rounded-md border transition-all",
                                    feedbackValue === "not-helpful"
                                      ? "bg-red-500/10 border-red-500/40 text-red-600"
                                      : "bg-[var(--bg-soft)] border-[var(--border)] text-[var(--fg-muted)] hover:border-red-500/40 hover:text-red-500"
                                  )}
                                >
                                  <ThumbsDown
                                    className="h-3 w-3"
                                    strokeWidth={2.5}
                                  />
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {isOpen && (
                      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/50 to-transparent" />
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* ============================================================ */}
        {/* STILL HAVE QUESTIONS CTA                                      */}
        {/* ============================================================ */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative mt-20 p-8 lg:p-14 rounded-[2.5rem] bg-[var(--card)]/60 backdrop-blur-xl border border-[var(--border)] text-center overflow-hidden shadow-2xl shadow-black/[0.04]"
        >
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/50 to-transparent pointer-events-none" />
          <div className="absolute -top-24 -right-20 w-72 h-72 bg-brand-500/[0.12] rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-20 w-72 h-72 bg-amber-500/[0.08] rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-4 right-8 text-[120px] font-black leading-none text-[var(--fg)]/[0.025] select-none pointer-events-none tracking-tighter">
            ★
          </div>

          <div className="relative z-10">
            <div className="relative inline-flex mb-7">
              <div className="absolute inset-0 -m-2 bg-brand-500/15 rounded-full blur-xl pointer-events-none" />
              <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500/15 to-transparent ring-1 ring-brand-500/25 grid place-items-center shadow-lg shadow-brand-500/10">
                <div className="w-11 h-11 rounded-xl bg-[var(--bg)] ring-1 ring-[var(--border)] grid place-items-center">
                  <MessageSquare
                    className="h-5 w-5 text-[var(--primary)]"
                    strokeWidth={2.5}
                  />
                </div>
              </div>
            </div>

            <h2 className="text-3xl lg:text-4xl font-black font-display mb-4 tracking-tight">
              Still have <span className="gradient-text">questions?</span>
            </h2>
            <p className="text-[var(--fg-muted)] mb-8 max-w-lg mx-auto text-base leading-relaxed font-medium">
              Can't find the answer you're looking for? Our friendly team is
              here to help — call, email, or visit the {SCHOOL.shortName}{" "}
              campus.
            </p>

            {/* Contact quick cards */}
            <div className="grid sm:grid-cols-2 gap-3 mb-8 max-w-xl mx-auto text-left">
              <a
                href={`tel:${SCHOOL.phone.replace(/\s/g, "")}`}
                className="group flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-soft)]/60 border border-[var(--border)] hover:border-brand-500/40 hover:bg-brand-500/[0.04] transition-all"
              >
                <div className="shrink-0 p-2 rounded-lg bg-emerald-500/10 ring-1 ring-emerald-500/20 text-emerald-500 group-hover:scale-110 transition-transform">
                  <Phone className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.18em] font-black text-[var(--fg-muted)]">
                    Call
                  </p>
                  <p className="text-sm font-bold text-[var(--fg)] group-hover:text-brand-500 transition-colors truncate">
                    {SCHOOL.phone}
                  </p>
                </div>
              </a>
              <a
                href={`mailto:${SCHOOL.email}`}
                className="group flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-soft)]/60 border border-[var(--border)] hover:border-brand-500/40 hover:bg-brand-500/[0.04] transition-all"
              >
                <div className="shrink-0 p-2 rounded-lg bg-blue-500/10 ring-1 ring-blue-500/20 text-blue-500 group-hover:scale-110 transition-transform">
                  <Mail className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.18em] font-black text-[var(--fg-muted)]">
                    Email
                  </p>
                  <p className="text-sm font-bold text-[var(--fg)] group-hover:text-brand-500 transition-colors truncate">
                    {SCHOOL.email}
                  </p>
                </div>
              </a>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="relative w-full sm:w-auto gradient-brand shadow-glow rounded-xl px-8 h-12 font-bold group overflow-hidden"
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                  <span className="relative inline-flex items-center">
                    Contact Support
                    <ArrowRight
                      className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                      strokeWidth={2.5}
                    />
                  </span>
                </Button>
              </Link>
              <Link href="/admission" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto rounded-xl px-8 h-12 font-bold bg-[var(--card)]/80 backdrop-blur-md border-[var(--border)] hover:border-[var(--primary)]/40 hover:bg-brand-500/[0.06] hover:text-[var(--primary)] transition-all duration-300"
                >
                  Apply Now
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ============================================================ */}
      {/* BACK TO TOP                                                    */}
      {/* ============================================================ */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            transition={{ duration: 0.3, ease: EASE }}
            onClick={scrollToTop}
            aria-label="Back to top"
            className="fixed bottom-6 right-6 z-50 grid place-items-center w-12 h-12 rounded-full gradient-brand text-white shadow-2xl shadow-brand-500/30 ring-1 ring-white/20 hover:scale-110 transition-all duration-300 group"
          >
            <ArrowUp
              className="h-5 w-5 group-hover:-translate-y-0.5 transition-transform duration-300"
              strokeWidth={2.5}
            />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
