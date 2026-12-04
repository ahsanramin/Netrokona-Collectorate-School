"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

import {
  useEffect,
  useState,
  useMemo,
  useCallback,
  useRef,
} from "react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import {
  Calendar,
  MapPin,
  Clock,
  ArrowRight,
  ArrowUp,
  CalendarDays,
  Download,
  Sparkles,
  Inbox,
  Loader2,
  Search,
  X,
  ChevronDown,
  ChevronRight,
  Filter,
  LayoutGrid,
  List,
  ExternalLink,
  Share2,
  Copy,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  TrendingUp,
  Zap,
  History,
  Bell,
  Star,
  Award,
  Compass,
  Heart,
  Home,
  Users,
  BookOpen,
  Info,
  Check,
  CalendarPlus,
  Landmark,
  PartyPopper,
  Flag,
  Trophy,
  Music,
  Palette,
  Mic,
  Globe,
} from "lucide-react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
} from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { api, extractArray } from "@/lib/api";
import { demoEvents, withDemoFallback } from "@/lib/demo-content";

/* ============================================================
 * TYPES
 * ============================================================ */

type Event = {
  _id: string;
  title: string;
  date: string;
  time?: string;
  location?: string;
  description?: string;
  image?: string;
};

type ViewMode = "timeline" | "grid";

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

/* ============================================================
 * HELPERS
 * ============================================================ */

function getFormattedDate(dateString: string) {
  const d = new Date(dateString);
  if (isNaN(d.getTime())) {
    return {
      day: "??",
      month: "???",
      year: "????",
      full: dateString,
      timestamp: 0,
    };
  }
  return {
    day: d.toLocaleDateString("en-US", { day: "2-digit" }),
    month: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    year: d.toLocaleDateString("en-US", { year: "numeric" }),
    full: d.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
      weekday: "long",
    }),
    timestamp: d.getTime(),
  };
}

function getRelativeLabel(timestamp: number): {
  label: string;
  tone: "today" | "soon" | "future" | "past";
} {
  if (!timestamp) return { label: "Date TBD", tone: "future" };
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const ev = new Date(timestamp);
  ev.setHours(0, 0, 0, 0);
  const days = Math.round((ev.getTime() - now.getTime()) / 86400000);

  if (days < 0) {
    return {
      label: days === -1 ? "Yesterday" : `${Math.abs(days)} days ago`,
      tone: "past",
    };
  }
  if (days === 0) return { label: "Today", tone: "today" };
  if (days === 1) return { label: "Tomorrow", tone: "soon" };
  if (days < 7) return { label: `In ${days} days`, tone: "soon" };
  if (days < 30) return { label: `In ${Math.round(days / 7)} weeks`, tone: "future" };
  if (days < 365) return { label: `In ${Math.round(days / 30)} months`, tone: "future" };
  return { label: `In ${Math.round(days / 365)} years`, tone: "future" };
}

function getCategoryIcon(title: string) {
  const t = title.toLowerCase();
  if (/sport|football|cricket|match|tournament/.test(t)) return Trophy;
  if (/music|song|concert|sing/.test(t)) return Music;
  if (/art|draw|paint|creative/.test(t)) return Palette;
  if (/speech|debate|orat|language|english/.test(t)) return Mic;
  if (/culture|festival|celebration|pohela|eid|new year/.test(t)) return PartyPopper;
  if (/national|independence|victory|flag/.test(t)) return Flag;
  if (/exam|test|result|academic/.test(t)) return BookOpen;
  if (/meeting|parent|ptm|committee/.test(t)) return Users;
  return CalendarDays;
}

function buildGoogleCalendarUrl(ev: Event): string {
  const start = new Date(ev.date);
  if (isNaN(start.getTime())) return "";
  let end = new Date(start);
  let allDay = false;

  if (ev.time) {
    const timeMatch = ev.time.match(/(\d{1,2}):?(\d{2})?\s*(AM|PM)?/i);
    if (timeMatch) {
      let hours = parseInt(timeMatch[1], 10);
      const minutes = timeMatch[2] ? parseInt(timeMatch[2], 10) : 0;
      const ampm = timeMatch[3]?.toUpperCase();
      if (ampm === "PM" && hours < 12) hours += 12;
      if (ampm === "AM" && hours === 12) hours = 0;
      start.setHours(hours, minutes, 0, 0);
      end = new Date(start);
      end.setHours(end.getHours() + 2);
    } else {
      allDay = true;
      end.setDate(end.getDate() + 1);
    }
  } else {
    allDay = true;
    end.setDate(end.getDate() + 1);
  }

  const fmt = (d: Date, isAllDay: boolean) => {
    const iso = d.toISOString().replace(/[-:]/g, "").split(".")[0];
    return isAllDay ? iso.split("T")[0] : iso + "Z";
  };

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: ev.title,
    dates: `${fmt(start, allDay)}/${fmt(end, allDay)}`,
    details: ev.description || `An event at ${SCHOOL.name}`,
    location: ev.location || SCHOOL.name,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/* ============================================================
 * HOOKS
 * ============================================================ */

function useCountdown(targetTs: number) {
  const [state, setState] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
    valid: targetTs > 0,
  });

  useEffect(() => {
    if (!targetTs) {
      setState({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false, valid: false });
      return;
    }
    const tick = () => {
      const diff = targetTs - Date.now();
      if (diff <= 0) {
        setState({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true, valid: true });
        return;
      }
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setState({ days, hours, minutes, seconds, isPast: false, valid: true });
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [targetTs]);

  return state;
}

/* ============================================================
 * SMALL UI COMPONENTS
 * ============================================================ */

function RelativePill({
  timestamp,
  size = "sm",
}: {
  timestamp: number;
  size?: "sm" | "md";
}) {
  const { label, tone } = getRelativeLabel(timestamp);
  const toneClasses = {
    today: "bg-rose-500/10 text-rose-600 ring-rose-500/20",
    soon: "bg-amber-500/10 text-amber-600 ring-amber-500/20",
    future: "bg-blue-500/10 text-blue-600 ring-blue-500/20",
    past: "bg-[var(--bg-soft)] text-[var(--fg-muted)] ring-[var(--border)]",
  }[tone];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-black uppercase tracking-[0.14em] ring-1 ${toneClasses} ${
        size === "sm"
          ? "px-2 py-0.5 text-[9px]"
          : "px-3 py-1 text-[10px]"
      }`}
    >
      {tone === "today" && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-rose-500" />
        </span>
      )}
      {label}
    </span>
  );
}

function EventCardActions({
  ev,
  onShare,
  onCopy,
}: {
  ev: Event;
  onShare: (ev: Event) => void;
  onCopy: (ev: Event) => void;
}) {
  const calendarUrl = useMemo(() => buildGoogleCalendarUrl(ev), [ev]);

  return (
    <div className="flex items-center gap-1.5">
      {calendarUrl && (
        <a
          href={calendarUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Add to Google Calendar"
          title="Add to Google Calendar"
          className="grid place-items-center w-8 h-8 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] text-[var(--fg-muted)] hover:text-brand-500 hover:border-brand-500/40 hover:bg-brand-500/10 transition-all"
        >
          <CalendarPlus className="h-3.5 w-3.5" strokeWidth={2.5} />
        </a>
      )}
      <button
        type="button"
        onClick={() => onCopy(ev)}
        aria-label="Copy event details"
        title="Copy event details"
        className="grid place-items-center w-8 h-8 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] text-[var(--fg-muted)] hover:text-brand-500 hover:border-brand-500/40 hover:bg-brand-500/10 transition-all"
      >
        <Copy className="h-3.5 w-3.5" strokeWidth={2.5} />
      </button>
      <button
        type="button"
        onClick={() => onShare(ev)}
        aria-label="Share event"
        title="Share event"
        className="grid place-items-center w-8 h-8 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] text-[var(--fg-muted)] hover:text-brand-500 hover:border-brand-500/40 hover:bg-brand-500/10 transition-all"
      >
        <Share2 className="h-3.5 w-3.5" strokeWidth={2.5} />
      </button>
    </div>
  );
}

/* ============================================================
 * MAIN PAGE
 * ============================================================ */

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<ViewMode>("timeline");
  const [showPast, setShowPast] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);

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

  /* ------------------ keyboard focus shortcut ------------------ */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      const typing =
        tag === "input" || tag === "textarea" || tag === "select";
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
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
      const r = await api.get<any>("/api/events");
      setEvents(withDemoFallback(extractArray<Event>(r), demoEvents));
    } catch (err: any) {
      setError(
        err?.message || "We couldn't load the events calendar right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /* ------------------ split into upcoming / past ------------------ */
  const { upcoming, past } = useMemo(() => {
    const now = Date.now();
    const sorted = [...events].sort((a, b) => {
      const ta = new Date(a.date).getTime() || 0;
      const tb = new Date(b.date).getTime() || 0;
      return ta - tb;
    });
    const u = sorted.filter((e) => {
      const t = new Date(e.date).getTime();
      return !isNaN(t) && t >= now;
    });
    const p = sorted
      .filter((e) => {
        const t = new Date(e.date).getTime();
        return !isNaN(t) && t < now;
      })
      .reverse();
    return { upcoming: u, past: p };
  }, [events]);

  /* ------------------ search filter ------------------ */
  const filterFn = useCallback(
    (list: Event[]) => {
      if (!search.trim()) return list;
      const q = search.toLowerCase();
      return list.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          (e.description || "").toLowerCase().includes(q) ||
          (e.location || "").toLowerCase().includes(q)
      );
    },
    [search]
  );

  const filteredUpcoming = useMemo(
    () => filterFn(upcoming),
    [upcoming, filterFn]
  );
  const filteredPast = useMemo(() => filterFn(past), [past, filterFn]);

  const featured = filteredUpcoming[0];
  const restUpcoming = filteredUpcoming.slice(1);

  /* ------------------ this week count ------------------ */
  const thisWeekCount = useMemo(() => {
    const now = Date.now();
    const weekAhead = now + 7 * 86400000;
    return upcoming.filter((e) => {
      const t = new Date(e.date).getTime();
      return t >= now && t <= weekAhead;
    }).length;
  }, [upcoming]);

  /* ------------------ countdown to next event ------------------ */
  const nextTs = featured ? new Date(featured.date).getTime() : 0;
  const countdown = useCountdown(nextTs);

  /* ------------------ share / copy handlers ------------------ */
  const shareText = useCallback((ev: Event) => {
    const d = getFormattedDate(ev.date);
    return `📅 ${ev.title}\n${d.full}${ev.time ? ` · ${ev.time}` : ""}${
      ev.location ? `\n📍 ${ev.location}` : ""
    }\n\nvia ${SCHOOL.name}`;
  }, []);

  const copyEvent = useCallback(
    async (ev: Event) => {
      try {
        await navigator.clipboard.writeText(shareText(ev));
        toast.success("Event details copied to clipboard");
      } catch {
        toast.error("Could not copy event details");
      }
    },
    [shareText]
  );

  const shareEvent = useCallback(
    async (ev: Event) => {
      const text = shareText(ev);
      if (typeof navigator !== "undefined" && (navigator as any).share) {
        try {
          await (navigator as any).share({
            title: ev.title,
            text,
            url: typeof window !== "undefined" ? window.location.href : "",
          });
          return;
        } catch {
          /* user cancelled — fall through to clipboard */
        }
      }
      await copyEvent(ev);
    },
    [copyEvent, shareText]
  );

  const scrollToTop = () =>
    window.scrollTo({ top: 0, behavior: "smooth" });

  const resetFilters = () => setSearch("");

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
        title="Events & Calendar"
        subtitle={`Stay informed about upcoming activities and programs at ${SCHOOL.name}.`}
        breadcrumbs={[{ label: "Events" }]}
      />

      {/* ==================================================================== */}
      {/* STATS BAND                                                          */}
      {/* ==================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pt-8 lg:pt-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              icon: CalendarDays,
              value: upcoming.length,
              label: "Upcoming Events",
              sub: "On the calendar",
              color: "text-blue-500",
              bg: "bg-blue-500/10",
              ring: "ring-blue-500/20",
            },
            {
              icon: Zap,
              value: thisWeekCount,
              label: "This Week",
              sub: "Happening soon",
              color: "text-amber-500",
              bg: "bg-amber-500/10",
              ring: "ring-amber-500/20",
            },
            {
              icon: History,
              value: past.length,
              label: "Past Events",
              sub: "Our story so far",
              color: "text-emerald-500",
              bg: "bg-emerald-500/10",
              ring: "ring-emerald-500/20",
            },
            {
              icon: Trophy,
              value: events.length,
              label: "Total Events",
              sub: "Since " + SCHOOL.established,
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

      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 py-10 lg:py-16 grid lg:grid-cols-12 gap-8 lg:gap-12 overflow-hidden">
        {/* Ambient background layers */}
        <div className="absolute inset-0 -z-20 pointer-events-none">
          <div className="absolute top-0 -right-24 w-[280px] sm:w-[560px] h-[280px] sm:h-[560px] bg-brand-500/[0.07] rounded-full blur-3xl" />
          <div className="absolute top-1/2 -left-24 w-[240px] sm:w-[520px] h-[240px] sm:h-[520px] bg-blue-500/[0.05] rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-[300px] sm:w-[600px] h-[300px] sm:h-[600px] bg-amber-500/[0.04] rounded-full blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
              backgroundSize: "28px 28px",
            }}
          />
        </div>

        {/* ==================================================================== */}
        {/* LEFT SIDEBAR — FEATURED + CONTROLS                                    */}
        {/* ==================================================================== */}
        <div className="lg:col-span-4 space-y-6">
          <div className="lg:sticky lg:top-28 space-y-6">
            {/* Featured event card */}
            {loading ? (
              <Skeleton className="h-[460px] rounded-[2.5rem]" />
            ) : error ? (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="relative rounded-[2.5rem] border border-red-500/20 bg-red-500/[0.04] backdrop-blur-md p-8 text-center overflow-hidden"
              >
                <div className="inline-flex w-16 h-16 rounded-2xl bg-red-500/10 ring-1 ring-red-500/20 items-center justify-center mb-4">
                  <AlertCircle className="h-8 w-8 text-red-500" strokeWidth={2.5} />
                </div>
                <h3 className="text-lg font-bold text-red-600 mb-1.5">
                  Could not load events
                </h3>
                <p className="text-xs text-red-500/80 font-medium mb-5">
                  {error}
                </p>
                <Button
                  onClick={() => void load()}
                  size="sm"
                  variant="outline"
                  className="rounded-lg"
                >
                  <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Retry
                </Button>
              </motion.div>
            ) : featured ? (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="relative p-7 sm:p-9 rounded-[2.5rem] gradient-brand text-white shadow-2xl shadow-[var(--primary)]/25 overflow-hidden group"
              >
                {/* Top hairline */}
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent z-20 pointer-events-none" />
                {/* Decorative glows */}
                <div className="absolute -top-16 -right-16 w-56 h-56 bg-white/[0.12] rounded-full blur-3xl group-hover:scale-150 transition-transform duration-[900ms] pointer-events-none" />
                <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-amber-400/[0.15] rounded-full blur-3xl group-hover:scale-125 transition-transform duration-[900ms] pointer-events-none" />
                {/* Dot-grid */}
                <div
                  className="absolute inset-0 opacity-[0.08] pointer-events-none"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
                    backgroundSize: "24px 24px",
                  }}
                />
                {/* Ghost watermark */}
                <div className="absolute -bottom-6 -right-2 text-[140px] font-black leading-none text-white/[0.06] select-none pointer-events-none tracking-tighter">
                  ★
                </div>

                <div className="relative z-10">
                  <div className="flex flex-wrap items-center gap-2 mb-5">
                    <Badge className="bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-xl px-3.5 py-1.5 text-[10px] uppercase tracking-[0.18em] font-black shadow-lg shadow-black/10 ring-1 ring-inset ring-white/20 rounded-full">
                      <Sparkles className="h-3 w-3 mr-1.5" strokeWidth={2.5} />
                      Featured Event
                    </Badge>
                    <RelativePill timestamp={nextTs} size="md" />
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-black font-display leading-[1.1] mb-3 tracking-tight drop-shadow-lg">
                    {featured.title}
                  </h3>
                  <p className="text-white/85 mb-6 leading-relaxed line-clamp-3 font-medium text-sm">
                    {featured.description ||
                      "Join us for this special upcoming event."}
                  </p>

                  {/* Countdown grid */}
                  {countdown.valid && !countdown.isPast && (
                    <div className="mb-5 grid grid-cols-4 gap-2">
                      {[
                        { value: countdown.days, label: "Days" },
                        { value: countdown.hours, label: "Hrs" },
                        { value: countdown.minutes, label: "Min" },
                        { value: countdown.seconds, label: "Sec" },
                      ].map((t, i) => (
                        <div
                          key={i}
                          className="relative rounded-xl bg-black/30 backdrop-blur-xl border border-white/10 ring-1 ring-inset ring-white/[0.04] py-2 text-center"
                        >
                          <p className="text-xl font-black tabular-nums leading-none text-white">
                            {String(t.value).padStart(2, "0")}
                          </p>
                          <p className="text-[9px] uppercase tracking-[0.14em] font-bold text-white/60 mt-1">
                            {t.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Meta block */}
                  <div className="relative space-y-2.5 text-sm font-bold bg-black/25 p-4 rounded-2xl backdrop-blur-xl border border-white/10 ring-1 ring-inset ring-white/[0.04]">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/15 grid place-items-center ring-1 ring-inset ring-white/20 shrink-0">
                        <Calendar className="h-3.5 w-3.5" strokeWidth={2.5} />
                      </div>
                      <span className="text-white/95 text-[13px]">
                        {getFormattedDate(featured.date).full}
                      </span>
                    </div>
                    {featured.time && (
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white/15 grid place-items-center ring-1 ring-inset ring-white/20 shrink-0">
                          <Clock className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </div>
                        <span className="text-white/95 text-[13px]">
                          {featured.time}
                        </span>
                      </div>
                    )}
                    {featured.location && (
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white/15 grid place-items-center ring-1 ring-inset ring-white/20 shrink-0">
                          <MapPin className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </div>
                        <span className="text-white/95 text-[13px]">
                          {featured.location}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="mt-5 flex gap-2">
                    {buildGoogleCalendarUrl(featured) && (
                      <a
                        href={buildGoogleCalendarUrl(featured)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 ring-1 ring-inset ring-white/10 text-[11px] font-black uppercase tracking-wider text-white transition-all"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" strokeWidth={2.5} />
                        Add
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => void shareEvent(featured)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 ring-1 ring-inset ring-white/10 text-[11px] font-black uppercase tracking-wider text-white transition-all"
                    >
                      <Share2 className="h-3.5 w-3.5" strokeWidth={2.5} />
                      Share
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              /* No upcoming events — inspirational card */
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
                className="relative rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-8 text-center overflow-hidden"
              >
                <div className="absolute -top-20 -right-20 w-48 h-48 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />
                <div className="relative inline-flex mb-5">
                  <div className="absolute inset-0 -m-3 bg-brand-500/15 rounded-full blur-2xl" />
                  <div className="relative w-16 h-16 rounded-2xl gradient-brand grid place-items-center text-white shadow-lg shadow-brand-500/25 ring-1 ring-white/20">
                    <Sparkles className="h-8 w-8" strokeWidth={2.5} />
                  </div>
                </div>
                <h3 className="text-lg font-black tracking-tight mb-1.5">
                  No upcoming events
                </h3>
                <p className="text-xs text-[var(--fg-muted)] font-medium max-w-xs mx-auto leading-relaxed">
                  The calendar is quiet right now — but a new season of events
                  is always just around the corner.
                </p>
              </motion.div>
            )}

            {/* Academic calendar download card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15, ease: EASE }}
            >
              <Card className="relative p-5 flex items-center gap-4 bg-[var(--card)]/70 backdrop-blur-xl border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-xl hover:shadow-brand-500/[0.06] transition-all duration-500 group cursor-pointer overflow-hidden rounded-[2rem]">
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
                <div className="absolute -top-8 -right-8 w-32 h-32 bg-brand-500/[0.08] rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                <div className="relative w-12 h-12 rounded-2xl bg-[var(--primary)]/10 ring-1 ring-[var(--primary)]/20 text-[var(--primary)] grid place-items-center shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.08] to-transparent pointer-events-none" />
                  <CalendarDays className="h-6 w-6 relative" strokeWidth={2.5} />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm tracking-tight">
                    Academic Calendar
                  </p>
                  <p className="text-[11px] text-[var(--fg-muted)] font-medium mt-0.5">
                    Full year PDF schedule
                  </p>
                </div>

                <Download
                  className="h-4 w-4 text-[var(--fg-muted)] group-hover:text-[var(--primary)] group-hover:-translate-y-0.5 transition-all duration-300 shrink-0"
                  strokeWidth={2.5}
                />
              </Card>
            </motion.div>

            {/* Info card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
              className="relative rounded-2xl border border-[var(--border)] bg-[var(--bg-soft)]/60 backdrop-blur-md p-4 overflow-hidden"
            >
              <div className="absolute -top-8 -right-8 w-24 h-24 bg-emerald-500/[0.06] rounded-full blur-2xl pointer-events-none" />
              <div className="flex items-start gap-3">
                <div className="shrink-0 p-2 rounded-lg bg-emerald-500/10 ring-1 ring-emerald-500/20 text-emerald-500">
                  <Bell className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[var(--fg)] tracking-tight">
                    Stay updated
                  </p>
                  <p className="text-[11px] text-[var(--fg-muted)] font-medium mt-0.5 leading-relaxed">
                    Follow the official {SCHOOL.shortName} page on{" "}
                    <a
                      href={SCHOOL.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--primary)] font-bold hover:underline"
                    >
                      Facebook
                    </a>{" "}
                    for real-time event updates.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* RIGHT SIDE — TIMELINE / GRID + CONTROLS                               */}
        {/* ==================================================================== */}
        <div className="lg:col-span-8 space-y-6">
          {/* Controls bar */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <Card className="rounded-2xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-3">
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                {/* Search */}
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] pointer-events-none" />
                  <Input
                    ref={searchRef}
                    placeholder="Search events…  (press / to focus)"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-11 pr-20 h-11 rounded-xl bg-[var(--bg-soft)] border-transparent focus:bg-[var(--bg)] focus:border-brand-500/40 focus:ring-2 focus:ring-brand-500/10 transition-all font-medium text-sm"
                  />
                  {search ? (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 grid place-items-center w-6 h-6 rounded-md hover:bg-[var(--fg)]/[0.06] text-[var(--fg-muted)] transition"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--bg)] border border-[var(--border)] text-[10px] font-bold text-[var(--fg-muted)]">
                      /
                    </kbd>
                  )}
                </div>

                {/* View toggle */}
                <div className="inline-flex rounded-xl bg-[var(--bg-soft)] border border-[var(--border)] p-1 shrink-0 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setView("timeline")}
                    aria-label="Timeline view"
                    aria-pressed={view === "timeline"}
                    className={`grid place-items-center w-9 h-9 rounded-lg transition-all ${
                      view === "timeline"
                        ? "bg-[var(--card)] text-[var(--fg)] shadow-sm"
                        : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("grid")}
                    aria-label="Grid view"
                    aria-pressed={view === "grid"}
                    className={`grid place-items-center w-9 h-9 rounded-lg transition-all ${
                      view === "grid"
                        ? "bg-[var(--card)] text-[var(--fg)] shadow-sm"
                        : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Result count */}
              {!loading && !error && events.length > 0 && (
                <div className="flex items-center justify-between flex-wrap gap-2 mt-3 pt-3 border-t border-[var(--border)] text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                  <div className="inline-flex items-center gap-2">
                    <Filter className="h-3 w-3" />
                    Showing{" "}
                    <span className="text-[var(--fg)]">
                      {filteredUpcoming.length + filteredPast.length}
                    </span>{" "}
                    of{" "}
                    <span className="text-[var(--fg)]">{events.length}</span>{" "}
                    {events.length === 1 ? "event" : "events"}
                  </div>
                  {search && (
                    <button
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1 text-red-500 hover:text-red-600 transition-colors"
                    >
                      <X className="h-3 w-3" /> Clear search
                    </button>
                  )}
                </div>
              )}
            </Card>
          </motion.div>

          {/* Loading skeleton */}
          {loading ? (
            <div className="space-y-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="relative md:pl-24">
                  <Skeleton className="hidden md:block absolute left-0 top-0 w-16 h-20 rounded-2xl" />
                  <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-6 sm:p-8 space-y-3">
                    <Skeleton className="h-5 w-20 rounded-full" />
                    <Skeleton className="h-7 w-3/4 rounded-lg" />
                    <div className="space-y-2 pt-2">
                      <Skeleton className="h-4 w-full rounded" />
                      <Skeleton className="h-4 w-11/12 rounded" />
                      <Skeleton className="h-4 w-9/12 rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            /* Error big state (right side) */
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="relative py-20 text-center border border-red-500/20 bg-gradient-to-b from-red-500/[0.06] to-transparent rounded-[2.5rem] backdrop-blur-md overflow-hidden"
            >
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-red-500/10 rounded-full blur-3xl -z-10" />
              <div className="inline-flex w-20 h-20 rounded-2xl bg-red-500/10 ring-1 ring-red-500/20 items-center justify-center mb-5">
                <AlertCircle className="h-10 w-10 text-red-500" strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-bold text-red-600 mb-2 tracking-tight">
                Could not load events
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
          ) : filteredUpcoming.length === 0 && filteredPast.length === 0 ? (
            /* Empty state */
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="relative py-24 text-center border border-dashed border-[var(--border)] rounded-[2.5rem] bg-[var(--card)]/40 backdrop-blur-md overflow-hidden"
            >
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />
              <div className="relative inline-flex mb-6">
                <div className="absolute inset-0 -m-3 bg-brand-500/10 rounded-full blur-2xl" />
                <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-brand-500/15 to-transparent ring-1 ring-brand-500/20 grid place-items-center">
                  <div className="w-16 h-16 rounded-full bg-[var(--bg-soft)] ring-1 ring-[var(--border)] grid place-items-center">
                    {search ? (
                      <Search
                        className="h-8 w-8 text-[var(--fg-muted)] opacity-60"
                        strokeWidth={2.5}
                      />
                    ) : (
                      <Inbox
                        className="h-8 w-8 text-[var(--fg-muted)] opacity-60"
                        strokeWidth={2.5}
                      />
                    )}
                  </div>
                </div>
              </div>
              <h3 className="text-xl font-bold mb-2 tracking-tight">
                {search ? "No events match your search" : "No events yet"}
              </h3>
              <p className="text-sm text-[var(--fg-muted)] font-medium max-w-sm mx-auto mb-6">
                {search
                  ? "Try a different keyword or clear the search to see all events."
                  : "Check back soon — the school is always preparing something new for the community."}
              </p>
              {search && (
                <Button
                  onClick={resetFilters}
                  variant="outline"
                  className="rounded-xl"
                >
                  <X className="mr-2 h-4 w-4" /> Clear Search
                </Button>
              )}
            </motion.div>
          ) : (
            <>
              {/* Upcoming events header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="brand"
                    className="px-3 py-1 text-[10px] uppercase tracking-[0.16em] font-black rounded-full"
                  >
                    <TrendingUp className="h-3 w-3 mr-1" />
                    Upcoming
                  </Badge>
                  <span className="text-xs font-bold text-[var(--fg-muted)] tabular-nums">
                    {filteredUpcoming.length}
                  </span>
                </div>
              </div>

              {/* Featured was already shown in sidebar; timeline = rest */}
              {restUpcoming.length === 0 && filteredUpcoming.length === 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-10 px-4 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)]/40"
                >
                  <Info className="h-6 w-6 text-[var(--fg-muted)] mx-auto mb-2" />
                  <p className="text-sm text-[var(--fg-muted)] font-medium">
                    That's the only upcoming event — check the{" "}
                    <button
                      onClick={() => setShowPast(true)}
                      className="text-[var(--primary)] font-bold hover:underline"
                    >
                      past events
                    </button>{" "}
                    below for more.
                  </p>
                </motion.div>
              )}

              {/* Timeline / Grid of rest */}
              {restUpcoming.length > 0 && (
                <div
                  className={
                    view === "timeline"
                      ? "relative space-y-6"
                      : "grid md:grid-cols-2 gap-5"
                  }
                >
                  {/* Timeline spine */}
                  {view === "timeline" && (
                    <div className="absolute left-8 top-8 bottom-8 w-px bg-gradient-to-b from-[var(--primary)] via-[var(--border)] to-transparent hidden md:block" />
                  )}

                  <AnimatePresence mode="popLayout">
                    {restUpcoming.map((ev, i) =>
                      view === "timeline" ? (
                        <TimelineCard
                          key={ev._id}
                          ev={ev}
                          index={i}
                          onShare={shareEvent}
                          onCopy={copyEvent}
                        />
                      ) : (
                        <GridCard
                          key={ev._id}
                          ev={ev}
                          index={i}
                          onShare={shareEvent}
                          onCopy={copyEvent}
                        />
                      )
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Past events collapsible */}
              {filteredPast.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, ease: EASE }}
                  className="pt-6 border-t border-[var(--border)]"
                >
                  <button
                    type="button"
                    onClick={() => setShowPast((v) => !v)}
                    aria-expanded={showPast}
                    className="w-full flex items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--bg-soft)]/60 border border-[var(--border)] hover:border-brand-500/30 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-[var(--bg)] ring-1 ring-[var(--border)] text-[var(--fg-muted)]">
                        <History className="h-4 w-4" strokeWidth={2.5} />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-black tracking-tight">
                          Past Events
                        </p>
                        <p className="text-[11px] text-[var(--fg-muted)] font-medium">
                          {filteredPast.length}{" "}
                          {filteredPast.length === 1 ? "event" : "events"} from
                          our history
                        </p>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 text-[var(--fg-muted)] group-hover:text-[var(--primary)] transition-all duration-300 ${
                        showPast ? "rotate-180" : ""
                      }`}
                      strokeWidth={2.5}
                    />
                  </button>

                  <AnimatePresence>
                    {showPast && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <div className="pt-4 space-y-3">
                          {filteredPast.map((ev, i) => (
                            <PastEventRow
                              key={ev._id}
                              ev={ev}
                              index={i}
                            />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ==================================================================== */}
      {/* CTA BAND                                                            */}
      {/* ==================================================================== */}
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
            <Sparkles className="h-3.5 w-3.5 mr-2" /> Never Miss a Moment
          </Badge>

          <h2 className="text-3xl lg:text-4xl font-black font-display tracking-tight mb-4 max-w-2xl mx-auto">
            Stay Connected with the{" "}
            <span className="gradient-text">{SCHOOL.shortName} Community</span>
          </h2>
          <p className="text-[var(--fg-muted)] text-lg font-medium leading-relaxed max-w-xl mx-auto mb-8">
            Follow the official page for real-time updates, event photos, and
            behind-the-scenes moments from the school.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={SCHOOL.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-brand shadow-glow text-white font-bold text-sm group/cta hover:shadow-xl transition-shadow"
            >
              <Star className="h-4 w-4" />
              Follow on Facebook
              <ArrowRight className="h-4 w-4 group-hover/cta:translate-x-1 transition-transform" />
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-brand-500/40 text-[var(--fg)] font-bold text-sm transition-colors"
            >
              <Users className="h-4 w-4" />
              Contact the School
            </Link>
          </div>

          <div className="pointer-events-none absolute inset-0 -z-[1]">
            <Star className="absolute top-10 left-10 h-6 w-6 text-amber-500/20" />
            <Compass className="absolute bottom-12 right-12 h-8 w-8 text-blue-500/20" />
            <Zap className="absolute top-16 right-20 h-6 w-6 text-brand-500/20" />
            <Award className="absolute bottom-16 left-24 h-6 w-6 text-emerald-500/20" />
            <Heart className="absolute top-24 left-1/3 h-5 w-5 text-rose-500/20" />
          </div>
        </motion.div>
      </section>

      {/* ==================================================================== */}
      {/* BACK TO TOP                                                          */}
      {/* ==================================================================== */}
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

/* ============================================================
 * TIMELINE CARD
 * ============================================================ */

function TimelineCard({
  ev,
  index,
  onShare,
  onCopy,
}: {
  ev: Event;
  index: number;
  onShare: (ev: Event) => void;
  onCopy: (ev: Event) => void;
}) {
  const date = getFormattedDate(ev.date);
  const CategoryIcon = getCategoryIcon(ev.title);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: index * 0.06, duration: 0.6, ease: EASE }}
      whileHover={{ y: -4 }}
      className="relative md:pl-24 group"
    >
      {/* Floating date badge */}
      <div className="hidden md:flex absolute left-0 top-0 w-16 h-20 rounded-2xl bg-[var(--card)]/80 backdrop-blur-md border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] group-hover:border-[var(--primary)]/50 flex-col items-center justify-center z-10 shadow-lg shadow-black/[0.02] group-hover:shadow-xl group-hover:shadow-brand-500/[0.12] transition-all duration-500 group-hover:-translate-y-1 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.06] to-transparent pointer-events-none" />
        <div className="absolute inset-0 -m-2 bg-brand-500/0 group-hover:bg-brand-500/20 rounded-2xl blur-md transition-colors duration-500 pointer-events-none -z-10" />
        <span className="relative text-2xl font-black text-[var(--primary)] leading-none mb-1 tracking-tight">
          {date.day}
        </span>
        <span className="relative text-[10px] font-black text-[var(--fg-muted)] tracking-[0.18em]">
          {date.month}
        </span>
        <span className="relative text-[9px] font-bold text-[var(--fg-muted)]/70 mt-0.5 tracking-wider">
          {date.year}
        </span>
      </div>

      {/* Card */}
      <div className="relative">
        <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-brand-500/[0.12] via-transparent to-blue-500/[0.08] opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none" />

        <Card className="relative p-6 sm:p-7 rounded-[2rem] bg-[var(--card)]/70 backdrop-blur-md border-[var(--border)] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.04] transition-all duration-500 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent pointer-events-none" />

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-500/10 text-brand-500 text-[10px] font-black uppercase tracking-[0.16em] ring-1 ring-brand-500/20">
              <CategoryIcon className="h-3 w-3" strokeWidth={2.5} />
              Event
            </div>
            <RelativePill timestamp={date.timestamp} />
            <span className="text-[11px] font-bold text-[var(--fg-muted)] md:hidden flex items-center gap-1.5 ml-auto">
              <Calendar className="h-3 w-3" strokeWidth={2.5} /> {date.full}
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-bold mb-2 group-hover:text-[var(--primary)] transition-colors duration-300 tracking-tight leading-snug">
            {ev.title}
          </h3>
          <p className="text-[var(--fg-muted)] leading-relaxed mb-4 line-clamp-3 font-medium text-sm">
            {ev.description || "No description provided for this event."}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border)]">
            <div className="flex flex-wrap items-center gap-2">
              {ev.time && (
                <span className="flex items-center gap-2 bg-[var(--bg-soft)]/80 backdrop-blur-md px-2.5 py-1.5 rounded-lg ring-1 ring-inset ring-[var(--border)] text-[11px] font-bold text-[var(--fg-muted)] hover:ring-brand-500/30 transition-colors">
                  <Clock
                    className="h-3 w-3 text-[var(--primary)]"
                    strokeWidth={2.5}
                  />
                  {ev.time}
                </span>
              )}
              {ev.location && (
                <span className="flex items-center gap-2 bg-[var(--bg-soft)]/80 backdrop-blur-md px-2.5 py-1.5 rounded-lg ring-1 ring-inset ring-[var(--border)] text-[11px] font-bold text-[var(--fg-muted)] hover:ring-brand-500/30 transition-colors">
                  <MapPin
                    className="h-3 w-3 text-[var(--primary)]"
                    strokeWidth={2.5}
                  />
                  {ev.location}
                </span>
              )}
            </div>
            <EventCardActions ev={ev} onShare={onShare} onCopy={onCopy} />
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/0 to-transparent group-hover:via-brand-500/50 transition-all duration-500" />
        </Card>
      </div>
    </motion.div>
  );
}

/* ============================================================
 * GRID CARD
 * ============================================================ */

function GridCard({
  ev,
  index,
  onShare,
  onCopy,
}: {
  ev: Event;
  index: number;
  onShare: (ev: Event) => void;
  onCopy: (ev: Event) => void;
}) {
  const date = getFormattedDate(ev.date);
  const CategoryIcon = getCategoryIcon(ev.title);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.06, duration: 0.6, ease: EASE }}
      whileHover={{ y: -6 }}
      className="relative group h-full"
    >
      <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-br from-brand-500/[0.12] via-transparent to-blue-500/[0.08] opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10 pointer-events-none" />

      <Card className="relative h-full overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/70 backdrop-blur-md hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.04] transition-all duration-500 flex flex-col">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent pointer-events-none" />

        {/* Date banner */}
        <div className="relative p-6 pb-3 flex items-start gap-3">
          <div className="shrink-0 w-14 h-16 rounded-xl bg-[var(--bg-soft)] ring-1 ring-[var(--border)] flex flex-col items-center justify-center group-hover:ring-brand-500/40 group-hover:bg-brand-500/[0.04] transition-all">
            <span className="text-xl font-black text-[var(--primary)] leading-none">
              {date.day}
            </span>
            <span className="text-[9px] font-black text-[var(--fg-muted)] tracking-[0.18em] mt-0.5">
              {date.month}
            </span>
            <span className="text-[8px] font-bold text-[var(--fg-muted)]/70 tracking-wider">
              {date.year}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-500 text-[9px] font-black uppercase tracking-[0.16em] ring-1 ring-brand-500/20 mb-1.5">
              <CategoryIcon className="h-2.5 w-2.5" strokeWidth={2.5} />
              Event
            </div>
            <RelativePill timestamp={date.timestamp} />
          </div>
        </div>

        <div className="px-6 pb-6 flex-1 flex flex-col">
          <h3 className="text-lg font-bold leading-snug mb-2 tracking-tight line-clamp-2 group-hover:text-[var(--primary)] transition-colors">
            {ev.title}
          </h3>
          <p className="text-sm text-[var(--fg-muted)] line-clamp-3 flex-1 font-medium leading-relaxed mb-4">
            {ev.description || "No description provided for this event."}
          </p>

          <div className="space-y-1.5 mb-3">
            {ev.time && (
              <div className="flex items-center gap-2 text-[11px] font-bold text-[var(--fg-muted)]">
                <Clock className="h-3 w-3 text-[var(--primary)]" strokeWidth={2.5} />
                {ev.time}
              </div>
            )}
            {ev.location && (
              <div className="flex items-center gap-2 text-[11px] font-bold text-[var(--fg-muted)] truncate">
                <MapPin className="h-3 w-3 text-[var(--primary)] shrink-0" strokeWidth={2.5} />
                <span className="truncate">{ev.location}</span>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between">
            <span className="text-[9px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
              {date.full.split(",")[0]}
            </span>
            <EventCardActions ev={ev} onShare={onShare} onCopy={onCopy} />
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/0 to-transparent group-hover:via-brand-500/50 transition-all duration-500" />
      </Card>
    </motion.div>
  );
}

/* ============================================================
 * PAST EVENT ROW
 * ============================================================ */

function PastEventRow({ ev, index }: { ev: Event; index: number }) {
  const date = getFormattedDate(ev.date);
  const CategoryIcon = getCategoryIcon(ev.title);

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04, duration: 0.4, ease: EASE }}
      className="relative group"
    >
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-soft)]/40 backdrop-blur-sm p-3 sm:p-4 hover:border-brand-500/30 hover:bg-[var(--bg-soft)]/70 transition-all">
        <div className="flex items-center gap-3">
          <div className="shrink-0 w-12 h-14 rounded-lg bg-[var(--card)] ring-1 ring-[var(--border)] flex flex-col items-center justify-center opacity-70 group-hover:opacity-100 transition-opacity">
            <span className="text-base font-black text-[var(--fg-muted)] leading-none">
              {date.day}
            </span>
            <span className="text-[8px] font-black text-[var(--fg-muted)]/70 tracking-[0.14em] mt-0.5">
              {date.month}
            </span>
            <span className="text-[7px] font-bold text-[var(--fg-muted)]/50 tracking-wider">
              {date.year}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <CategoryIcon
                className="h-3 w-3 text-[var(--fg-muted)]"
                strokeWidth={2.5}
              />
              <span className="text-[9px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)]">
                Past Event
              </span>
            </div>
            <p className="text-sm font-bold text-[var(--fg)] tracking-tight line-clamp-1 group-hover:text-brand-500 transition-colors">
              {ev.title}
            </p>
            {ev.location && (
              <p className="text-[11px] text-[var(--fg-muted)] font-medium truncate mt-0.5 flex items-center gap-1">
                <MapPin className="h-2.5 w-2.5 shrink-0" strokeWidth={2.5} />
                {ev.location}
              </p>
            )}
          </div>
          <ChevronRight
            className="h-4 w-4 text-[var(--fg-muted)]/50 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all shrink-0"
            strokeWidth={2.5}
          />
        </div>
      </div>
    </motion.div>
  );
}
