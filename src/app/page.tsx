"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

/**
 * Netrokona Collectorate School homepage.
 *
 * Editorial order:
 * Hero → Notices → Chairman → Principal → Faculty → School story → Learning approach →
 * Trust → Faculty → Gallery → Achievements → Events → Articles →
 * Testimonials → Partners → FAQ → Admission call to action.
 */

import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Building2,
  GraduationCap,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { demoArticles, demoEvents, demoNotices, withDemoFallback } from "@/lib/demo-content";
import { Hero } from "@/components/home/hero";
import dynamic from "next/dynamic";
const NoticeBoard = dynamic(() => import("@/components/home/notice-board").then((m) => m.NoticeBoard));
const Chairman = dynamic(() => import("@/components/home/chairman").then((m) => m.Chairman));
const Principal = dynamic(() => import("@/components/home/principal").then((m) => m.Principal));
const VicePrincipal = dynamic(() => import("@/components/home/vice-principal").then((m) => m.VicePrincipal));
const Stats = dynamic(() => import("@/components/home/stats").then((m) => m.Stats));
const GoverningInfo = dynamic(() => import("@/components/home/governing-info").then((m) => m.GoverningInfo));
const GoverningBody = dynamic(() => import("@/components/home/governing-body").then((m) => m.GoverningBody));
const HowWeWork = dynamic(() => import("@/components/home/how-we-work").then((m) => m.HowWeWork));
const TrustSection = dynamic(() => import("@/components/home/trust-section").then((m) => m.TrustSection));
const TeachersSection = dynamic(() => import("@/components/home/teachers-section").then((m) => m.TeachersSection));
const GalleryPreview = dynamic(() => import("@/components/home/gallery-preview").then((m) => m.GalleryPreview));
const Achievements = dynamic(() => import("@/components/home/achievements").then((m) => m.Achievements));
const UpcomingEvents = dynamic(() => import("@/components/home/upcoming-events").then((m) => m.UpcomingEvents));
const BlogPreview = dynamic(() => import("@/components/home/blog-preview").then((m) => m.BlogPreview));
const Testimonials = dynamic(() => import("@/components/home/testimonials").then((m) => m.Testimonials));
const Partners = dynamic(() => import("@/components/home/partners").then((m) => m.Partners));
const FAQ = dynamic(() => import("@/components/home/faq").then((m) => m.FAQ));
const ReviewsSection = dynamic(() => import("@/components/home/reviews-section").then((m) => m.ReviewsSection));
const MeetDeveloper = dynamic(() => import("@/components/home/meet-developer").then((m) => m.MeetDeveloper));
const CTA = dynamic(() => import("@/components/home/cta").then((m) => m.CTA));
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const EASE = [0.22, 1, 0.36, 1] as const;
const CACHE_KEY = "ncs-home-cache-v2";
const CACHE_TTL_MS = 5 * 60 * 1000;

type HomeData = Record<string, any>;
type LoadState = "loading" | "ready" | "error";

function readCache(): HomeData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data?: HomeData; timestamp?: number };
    if (!parsed.data || !parsed.timestamp) return null;
    return parsed.data; // Render stale cache instantly, then refresh in background.
  } catch {
    return null;
  }
}

function writeCache(data: HomeData) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
  } catch {
    // Cache is an enhancement only.
  }
}

class SectionBoundary extends Component<
  { name: string; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {}

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
        <div className="rounded-3xl border border-dashed border-amber-500/30 bg-amber-500/[0.04] p-8 text-center">
          <AlertTriangle className="mx-auto mb-3 h-8 w-8 text-amber-500" />
          <p className="text-sm font-bold text-[var(--fg)]">
            {this.props.name} could not be displayed
          </p>
          <p className="mt-1 text-xs font-medium text-[var(--fg-muted)]">
            The rest of the homepage is unaffected.
          </p>
        </div>
      </section>
    );
  }
}

function HomeSkeleton() {
  return (
    <div className="premium-page-shell mx-auto max-w-7xl space-y-10 px-4 py-8 lg:px-8" role="status" aria-label="Loading homepage">
      <Skeleton className="h-[72vh] w-full rounded-[2rem] animate-shimmer" />
      <div className="grid gap-5 md:grid-cols-3">
        <Skeleton className="h-44 rounded-3xl animate-shimmer" />
        <Skeleton className="h-44 rounded-3xl animate-shimmer" />
        <Skeleton className="h-44 rounded-3xl animate-shimmer" />
      </div>
      <Skeleton className="h-80 w-full rounded-[2rem] animate-shimmer" />
    </div>
  );
}

export default function HomePage() {
  const reduceMotion = useReducedMotion() ?? false;
  const [data, setData] = useState<HomeData | null>(null);
  const [status, setStatus] = useState<LoadState>("loading");
  const [refreshing, setRefreshing] = useState(false);
  const [online, setOnline] = useState(true);
  const lastFetchRef = useRef(0);

  const fetchHomeData = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    try {
      const response = await api.get<HomeData>("/api/home");
      const home = (response as any)?.data || response;
      if (!home || typeof home !== "object" || !("school" in home || "teachers" in home)) {
        throw new Error("Homepage data is incomplete.");
      }
      writeCache(home);
      lastFetchRef.current = Date.now();
      setData(home);
      setStatus("ready");
      
    } catch {
      setStatus((current) => (data || current === "ready" ? "ready" : "error"));
      if (silent) toast.error("Could not refresh homepage data.");
    } finally {
      setRefreshing(false);
    }
  }, [data]);

  useEffect(() => {
    const cached = readCache();
    if (cached) {
      setData(cached);
      setStatus("ready");
      void fetchHomeData(true);
    } else {
      void fetchHomeData(false);
    }
    // Initial load only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const updateOnline = () => {
      setOnline(navigator.onLine);
      if (navigator.onLine) void fetchHomeData(true);
    };
    setOnline(navigator.onLine);
    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);
    return () => {
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, [fetchHomeData]);

  useEffect(() => {
    const onFocus = () => {
      if (Date.now() - lastFetchRef.current > CACHE_TTL_MS) void fetchHomeData(true);
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [fetchHomeData]);

  if (status === "loading" && !data) return (<main className="min-h-screen"><Hero /></main>);

  if (status === "error" && !data) {
    return (
      <main className="premium-page-shell mx-auto flex min-h-[65vh] max-w-3xl items-center px-4 py-16">
        <div className="premium-glass-panel w-full rounded-[2rem] p-8 text-center sm:p-12">
          <WifiOff className="mx-auto h-12 w-12 text-red-500" />
          <h1 className="mt-5 font-display text-3xl font-black text-[var(--fg)]">
            Homepage unavailable
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm font-medium leading-7 text-[var(--fg-muted)]">
            {online
              ? "The school server could not be reached. Please try again in a moment."
              : "You appear to be offline. Reconnect and try again."}
          </p>
          <Button className="mt-7" onClick={() => void fetchHomeData(false)}>
            <RefreshCw className="h-4 w-4" /> Try again
          </Button>
        </div>
      </main>
    );
  }

  const home = data || {};

  const sections: Array<{ name: string; content: ReactNode }> = [
    { name: "Hero", content: <Hero /> },
    { name: "Notice Board", content: <NoticeBoard notices={withDemoFallback(home.latestNotices, demoNotices)} /> },
    { name: "Chairman", content: <Chairman data={home.chairman} /> },
    { name: "Governing Body", content: <GoverningBody members={home.governingBody || []} /> },
    { name: "Principal", content: <Principal data={home.principal} showFallback={false} /> },
    {
      name: "Faculty",
      content: (
        <TeachersSection
          teachers={home.teachers || []}
          showStats={false}
          showControls={false}
        />
      ),
    },
    { name: "Vice Principal", content: <VicePrincipal data={home.vicePrincipal} /> },
    { name: "School at a Glance", content: <Stats data={home.stats} /> },
    { name: "About the School", content: <GoverningInfo about={home.about} /> },
    { name: "How We Work", content: <HowWeWork /> },
    { name: "Why Families Trust Us", content: <TrustSection reasons={home.trustReasons || []} /> },
    { name: "Gallery", content: <GalleryPreview /> },
    { name: "Achievements", content: <Achievements stats={home.stats} /> },
    { name: "Upcoming Events", content: <UpcomingEvents events={withDemoFallback(home.upcomingEvents, demoEvents)} /> },
    { name: "Articles", content: <BlogPreview articles={withDemoFallback(home.latestArticles, demoArticles)} /> },
    { name: "Testimonials", content: <Testimonials testimonials={home.testimonials || []} /> },
    { name: "Partners", content: <Partners /> },
    { name: "Frequently Asked Questions", content: <FAQ faqs={home.faqs || []} /> },
    { name: "Reviews", content: <ReviewsSection /> },
    { name: "Meet the Developer", content: <MeetDeveloper /> },
    { name: "Admission", content: <CTA /> },
  ];

  return (
    <div className="min-h-screen">
      <AnimatePresence>
        {refreshing && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed left-1/2 top-24 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)]/90 px-4 py-2 text-xs font-black text-[var(--fg)] shadow-xl backdrop-blur-xl"
            role="status"
          >
            <RefreshCw className="h-3.5 w-3.5 animate-spin text-[var(--primary)]" />
            Refreshing homepage
          </motion.div>
        )}
      </AnimatePresence>

      {sections.map((section) => (
        <SectionBoundary key={section.name} name={section.name}>
          {section.content}
        </SectionBoundary>
      ))}

      <footer className="mx-auto max-w-7xl px-4 py-7 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] font-black uppercase tracking-[0.16em] text-[var(--fg-muted)] opacity-60">
          <span className="inline-flex items-center gap-1.5">
            <GraduationCap className="h-3 w-3" /> Netrokona Collectorate School
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3 w-3 text-emerald-500" /> EIIN 138346
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="h-3 w-3 text-amber-500" /> Established 2016
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-brand-500" /> Aurum Prime X Edition
          </span>
        </div>
      </footer>
    </div>
  );
}
