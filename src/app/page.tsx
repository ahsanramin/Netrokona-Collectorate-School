"use client";

/* ==========================================================================
 *  NETROKONA COLLECTORATE SCHOOL — HOME PAGE (AURUM PRIME EDITION)
 *  ==========================================================================
 *  File: src/app/page.tsx
 *  Institution: Netrokona Collectorate School (EIIN 138346 · est. 2016)
 *  Language: 100% English
 *  Aesthetic: Navy · Emerald · Gold · Cream
 *  Features: Session cache · SWR · Network detection · Smart retry ·
 *            Section error boundaries · Progressive loading
 *  ========================================================================== */

import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  Component,
  type ReactNode,
  type ErrorInfo,
} from "react";
import { api } from "@/lib/api";
import { Hero } from "@/components/home/hero";
import { NoticeBoard } from "@/components/home/notice-board";
import { Stats } from "@/components/home/stats";
import { Chairman } from "@/components/home/chairman";
import { Principal } from "@/components/home/principal";
import { VicePrincipal } from "@/components/home/vice-principal";
import { TeachersSection } from "@/components/home/teachers-section";
import { GoverningInfo } from "@/components/home/governing-info";
import { HowWeWork } from "@/components/home/how-we-work";
import { TrustSection } from "@/components/home/trust-section";
import { GalleryPreview } from "@/components/home/gallery-preview";
import { Achievements } from "@/components/home/achievements";
import { UpcomingEvents } from "@/components/home/upcoming-events";
import { Testimonials } from "@/components/home/testimonials";
import { Partners } from "@/components/home/partners";
import { BlogPreview } from "@/components/home/blog-preview";
import { FAQ } from "@/components/home/faq";
import { CTA } from "@/components/home/cta";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";
import {
  ServerCrash,
  RefreshCw,
  Sparkles,
  WifiOff,
  AlertTriangle,
  Clock,
  ShieldCheck,
  AlertCircle,
  GraduationCap,
  Building2,
} from "lucide-react";
import { toast } from "sonner";

/* ==========================================================================
 *  SECTION 1: CONSTANTS
 * ========================================================================== */

const EASE = [0.22, 1, 0.36, 1] as const;

const CACHE_KEY = "ncs-home-cache-v1";
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_RETRIES = 3;

const SCHOOL = {
  name: "Netrokona Collectorate School",
  short: "Netrokona Collectorate",
  eiin: "138346",
  established: "2016",
  motto: "Knowledge · Discipline · Service",
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
};

/* ==========================================================================
 *  SECTION 2: TYPES
 *  ========================================================================== */

type CacheEntry = {
  data: any;
  timestamp: number;
};

type State = {
  status: "idle" | "loading" | "success" | "error" | "stale";
  data: any | null;
  error: string | null;
  attempt: number;
  isFromCache: boolean;
  isRefreshing: boolean;
};

type Action =
  | { type: "FETCH_START"; isSilent: boolean }
  | { type: "FETCH_SUCCESS"; data: any; isFromCache: boolean }
  | { type: "FETCH_ERROR"; error: string }
  | { type: "FETCH_RETRY" }
  | { type: "HYDRATE_FROM_CACHE"; data: any };

const initialState: State = {
  status: "idle",
  data: null,
  error: null,
  attempt: 0,
  isFromCache: false,
  isRefreshing: false,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "FETCH_START":
      return {
        ...state,
        status: action.isSilent && state.data ? "stale" : "loading",
        isRefreshing: action.isSilent,
        error: null,
      };
    case "FETCH_SUCCESS":
      return {
        ...state,
        status: "success",
        data: action.data,
        error: null,
        attempt: 0,
        isFromCache: action.isFromCache,
        isRefreshing: false,
      };
    case "FETCH_ERROR":
      return {
        ...state,
        status: state.data ? "stale" : "error",
        error: action.error,
        isRefreshing: false,
      };
    case "FETCH_RETRY":
      return { ...state, attempt: state.attempt + 1, error: null };
    case "HYDRATE_FROM_CACHE":
      return {
        ...state,
        status: "stale",
        data: action.data,
        isFromCache: true,
      };
    default:
      return state;
  }
}

/* ==========================================================================
 *  SECTION 3: CACHE HELPERS
 *  ========================================================================== */

function readCache(): CacheEntry | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry;
    if (!parsed?.data || typeof parsed.timestamp !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(data: any): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ data, timestamp: Date.now() })
    );
  } catch {
    /* ignore quota errors */
  }
}

function isCacheFresh(entry: CacheEntry | null): boolean {
  if (!entry) return false;
  return Date.now() - entry.timestamp < CACHE_TTL_MS;
}

/* ==========================================================================
 *  SECTION 4: SECTION ERROR BOUNDARY
 *  ========================================================================== */

interface SectionBoundaryProps {
  name: string;
  children: ReactNode;
}

interface SectionBoundaryState {
  hasError: boolean;
}

class SectionBoundary extends Component<
  SectionBoundaryProps,
  SectionBoundaryState
> {
  constructor(props: SectionBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): SectionBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(
      `❌ Section "${this.props.name}" crashed:`,
      error,
      errorInfo
    );
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="relative max-w-7xl mx-auto px-4 lg:px-8 py-12">
          <div className="relative rounded-3xl border border-dashed border-amber-500/30 bg-amber-500/[0.04] p-8 text-center backdrop-blur-sm">
            <AlertTriangle
              className="h-8 w-8 text-amber-500 mx-auto mb-3"
              strokeWidth={2.5}
            />
            <p className="text-sm font-bold text-[var(--fg)] mb-1">
              {this.props.name} couldn&rsquo;t be displayed
            </p>
            <p className="text-xs text-[var(--fg-muted)] font-medium">
              The rest of the page is unaffected. Try refreshing below.
            </p>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}

/* ==========================================================================
 *  SECTION 5: ENRICHED SKELETON
 *  ========================================================================== */

function HomeSkeleton() {
  return (
    <div className="relative max-w-7xl mx-auto px-4 py-8 space-y-12 overflow-hidden">
      {/* Ambient background */}
      <div className="absolute inset-0 -z-20 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-brand-500/[0.06] rounded-full blur-[120px]" />
        <div className="absolute top-1/3 -left-24 w-[480px] h-[480px] bg-blue-500/[0.04] rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 -right-24 w-[520px] h-[520px] bg-amber-500/[0.04] rounded-full blur-3xl" />
      </div>

      {/* Brand chip */}
      <div className="flex justify-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)]">
          <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
          <span className="text-[10px] uppercase tracking-[0.2em] font-black text-[var(--fg-muted)]">
            Loading {SCHOOL.short}…
          </span>
        </div>
      </div>

      {/* Hero skeleton */}
      <div className="relative rounded-[3rem] border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-md overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
        <Skeleton className="h-[70vh] sm:h-[80vh] w-full rounded-none animate-shimmer" />
      </div>

      {/* Notice Board skeleton */}
      <div className="grid lg:grid-cols-12 gap-6 lg:gap-8">
        <div className="lg:col-span-8 relative rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-md p-4 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
          <Skeleton className="h-10 w-40 rounded-xl mb-4" />
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton
                key={i}
                className="h-20 w-full rounded-xl animate-shimmer"
              />
            ))}
          </div>
        </div>
        <div className="lg:col-span-4 relative rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-md p-4 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
          <Skeleton className="h-10 w-40 rounded-xl mb-4" />
          <Skeleton className="h-64 w-full rounded-xl animate-shimmer" />
        </div>
      </div>

      {/* Stats skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="relative rounded-3xl border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-md p-2 overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
            <Skeleton className="h-32 rounded-[1.35rem] animate-shimmer" />
          </div>
        ))}
      </div>

      {/* Leadership skeleton */}
      <div className="grid md:grid-cols-2 gap-6">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="relative rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-md p-4 overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
            <Skeleton className="aspect-[4/3] w-full rounded-2xl animate-shimmer" />
          </div>
        ))}
      </div>

      {/* Teachers grid skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="relative rounded-3xl border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-md p-2 overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
            <Skeleton className="aspect-[4/5] rounded-[1.35rem] animate-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==========================================================================
 *  SECTION 6: ERROR UI
 *  ========================================================================== */

interface ErrorStateProps {
  error: string;
  isOnline: boolean;
  attempt: number;
  onRetry: () => void;
  hasCachedData: boolean;
  onUseCache: () => void;
}

function ErrorState({
  error,
  isOnline,
  attempt,
  onRetry,
  hasCachedData,
  onUseCache,
}: ErrorStateProps) {
  const prefersReducedMotion = useReducedMotion() ?? false;

  return (
    <div className="relative min-h-[80vh] flex items-center justify-center px-4 py-16 overflow-hidden bg-[var(--bg)]">
      {/* Ambient background */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] bg-red-500/[0.08] rounded-full blur-[120px]" />
        <div className="absolute top-1/3 -left-24 w-[400px] h-[400px] bg-amber-500/[0.05] rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE }}
        className="relative z-10 max-w-lg w-full p-8 sm:p-10 rounded-[2.5rem] bg-[var(--card)]/70 backdrop-blur-2xl border border-[var(--border)] shadow-2xl text-center overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-red-500/60 to-transparent pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-red-500/[0.06] rounded-full blur-3xl pointer-events-none" />

        {/* Eyebrow */}
        <div className="relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-500/10 backdrop-blur-md border border-red-500/25 text-[10px] font-black text-red-500 uppercase tracking-[0.2em] mb-6">
          <Sparkles className="h-3 w-3" strokeWidth={2.5} />
          {isOnline ? "Server Issue" : "Offline"}
        </div>

        {/* Icon medallion */}
        <motion.div
          animate={
            prefersReducedMotion
              ? {}
              : {
                  rotate: [0, -3, 3, 0],
                }
          }
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative mx-auto mb-6 w-max"
        >
          <div className="absolute inset-0 -m-4 bg-red-500/20 rounded-full blur-2xl pointer-events-none" />
          <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-red-500/20 to-red-500/[0.04] ring-1 ring-red-500/25 grid place-items-center">
            {isOnline ? (
              <ServerCrash
                className="h-9 w-9 text-red-500"
                strokeWidth={2.5}
              />
            ) : (
              <WifiOff className="h-9 w-9 text-red-500" strokeWidth={2.5} />
            )}
          </div>
        </motion.div>

        {/* Headline */}
        <h2 className="relative text-2xl sm:text-3xl font-black mb-3 text-[var(--fg)] tracking-tight">
          {isOnline ? (
            <>
              Connection{" "}
              <span className="gradient-text">Interrupted</span>
            </>
          ) : (
            <>
              You&rsquo;re <span className="gradient-text">Offline</span>
            </>
          )}
        </h2>

        {/* Body */}
        <p className="relative text-sm text-[var(--fg-muted)] mb-6 leading-relaxed font-medium">
          {isOnline
            ? "We couldn't connect to the school server. This is usually a temporary issue — please try again."
            : "Please check your internet connection and try again."}
        </p>

        {/* Error detail */}
        {error && (
          <div className="relative mb-6 p-3 rounded-xl bg-red-500/[0.06] border border-red-500/20 text-left">
            <p className="text-[10px] uppercase tracking-[0.16em] font-black text-red-500 mb-1">
              Details
            </p>
            <p className="text-[11px] font-mono text-[var(--fg-muted)] break-all leading-relaxed">
              {error}
            </p>
          </div>
        )}

        {/* Attempt counter */}
        {attempt > 0 && (
          <div className="relative mb-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-soft)] border border-[var(--border)] text-[10px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)]">
            <Clock className="h-3 w-3" strokeWidth={2.5} />
            Attempt {attempt} of {MAX_RETRIES}
          </div>
        )}

        {/* Actions */}
        <div className="relative space-y-2.5">
          <Button
            onClick={onRetry}
            size="lg"
            disabled={attempt >= MAX_RETRIES}
            className="relative w-full gradient-brand shadow-glow rounded-xl h-14 font-bold group overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <span className="relative inline-flex items-center">
              <RefreshCw
                className="h-4 w-4 mr-2 group-hover:rotate-180 transition-transform duration-700"
                strokeWidth={2.5}
              />
              {attempt >= MAX_RETRIES ? "Max Attempts Reached" : "Retry Connection"}
            </span>
          </Button>

          {hasCachedData && (
            <Button
              onClick={onUseCache}
              size="lg"
              variant="outline"
              className="relative w-full rounded-xl h-12 font-bold group"
            >
              <ShieldCheck
                className="h-4 w-4 mr-2 text-emerald-500 group-hover:scale-110 transition-transform"
                strokeWidth={2.5}
              />
              View Cached Version
            </Button>
          )}
        </div>

        {/* Help text */}
        <p className="relative mt-6 text-[10px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] opacity-60">
          Still stuck? Contact{" "}
          <a
            href={`mailto:${SCHOOL.email}`}
            className="text-brand-500 hover:underline underline-offset-2"
          >
            {SCHOOL.email}
          </a>
        </p>
      </motion.div>
    </div>
  );
}

/* ==========================================================================
 *  SECTION 7: STALE BANNER
 *  ========================================================================== */

interface StaleBannerProps {
  isRefreshing: boolean;
  onRefresh: () => void;
}

function StaleBanner({ isRefreshing, onRefresh }: StaleBannerProps) {
  return (
    <div className="sticky top-20 z-40 mx-auto max-w-7xl px-4 lg:px-8 mb-4">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="relative flex items-center gap-3 px-4 py-2.5 rounded-xl bg-amber-500/[0.08] backdrop-blur-md border border-amber-500/25 shadow-md"
      >
        <AlertCircle
          className="h-4 w-4 text-amber-500 shrink-0"
          strokeWidth={2.5}
        />
        <span className="text-[11px] font-bold text-[var(--fg)] flex-1">
          {isRefreshing
            ? "Refreshing latest data…"
            : "Showing cached content — data may be slightly out of date."}
        </span>
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-600 text-[10px] uppercase tracking-[0.14em] font-black transition-colors disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`}
            strokeWidth={2.5}
          />
          Refresh
        </button>
      </motion.div>
    </div>
  );
}

/* ==========================================================================
 *  SECTION 8: MAIN COMPONENT
 *  ========================================================================== */

export default function HomePage() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [state, dispatch] = useReducer(reducer, initialState);
  const [isOnline, setIsOnline] = useState(true);
  const lastFetchRef = useRef<number>(0);
  const retryTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* -------------------- Network status -------------------- */
  useEffect(() => {
    if (typeof navigator !== "undefined") {
      setIsOnline(navigator.onLine);
    }
    const handleOnline = () => {
      setIsOnline(true);
      toast.success("Back online — refreshing…");
      void fetchHomeData(true);
    };
    const handleOffline = () => {
      setIsOnline(false);
      toast.error("You are offline");
    };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* -------------------- Fetch with retry -------------------- */
  const fetchHomeData = useCallback(
    async (silent = false) => {
      if (retryTimeoutRef.current) clearTimeout(retryTimeoutRef.current);
      dispatch({ type: "FETCH_START", isSilent: silent });

      try {
        const r = await api.get<any>("/api/home");
        const unwrapped = r?.data || r;

        if (!unwrapped || typeof unwrapped !== "object") {
          throw new Error("Invalid response shape from /api/home");
        }

        // Basic shape validation
        const hasRequiredFields =
          "school" in unwrapped ||
          "hero" in unwrapped ||
          "teachers" in unwrapped;

        if (!hasRequiredFields) {
          console.warn(
            "⚠️ /api/home returned object but expected fields are missing:",
            Object.keys(unwrapped)
          );
        }

        writeCache(unwrapped);
        lastFetchRef.current = Date.now();
        dispatch({
          type: "FETCH_SUCCESS",
          data: unwrapped,
          isFromCache: false,
        });

        if (silent) {
          toast.success("Fresh data loaded", { duration: 2000 });
        }
      } catch (err: any) {
        const msg =
          err?.message ||
          "Unknown error while contacting the school server";
        console.error("❌ Failed to load homepage data:", err);

        dispatch({ type: "FETCH_ERROR", error: msg });
        dispatch({ type: "FETCH_RETRY" });

        // Auto-retry with exponential backoff
        const attemptNumber = state.attempt + 1;
        if (attemptNumber < MAX_RETRIES && isOnline) {
          const delay = Math.min(1000 * 2 ** attemptNumber, 8000);
          console.log(
            `🔄 Retrying in ${delay}ms (attempt ${attemptNumber + 1})`
          );
          retryTimeoutRef.current = setTimeout(() => {
            void fetchHomeData(silent);
          }, delay);
        }
      }
    },
    [state.attempt, isOnline]
  );

  /* -------------------- Initial mount -------------------- */
  useEffect(() => {
    // 1. Try cache first (instant paint)
    const cached = readCache();
    if (cached && isCacheFresh(cached)) {
      dispatch({ type: "HYDRATE_FROM_CACHE", data: cached.data });
      // Then background-refresh
      void fetchHomeData(true);
      return;
    }

    // 2. Otherwise fetch fresh
    void fetchHomeData(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* -------------------- Focus refetch (SWR pattern) -------------------- */
  useEffect(() => {
    const handleFocus = () => {
      // Only refetch if last fetch was > 5 min ago and page is visible
      const stale = Date.now() - lastFetchRef.current > CACHE_TTL_MS;
      if (stale && state.status === "success" && !state.isRefreshing) {
        void fetchHomeData(true);
      }
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [state.status, state.isRefreshing, fetchHomeData]);

  /* -------------------- Manual refresh -------------------- */
  const handleManualRefresh = () => {
    void fetchHomeData(true);
  };

  const handleUseCache = () => {
    const cached = readCache();
    if (cached) {
      dispatch({ type: "HYDRATE_FROM_CACHE", data: cached.data });
      toast.success("Showing cached version");
    }
  };

  /* -------------------- Data memoization -------------------- */
  const memoizedData = useMemo(() => state.data, [state.data]);

  /* ==========================================================================
   *  RENDER: ERROR STATE
   *  ========================================================================== */
  if (state.status === "error" && !state.data) {
    const cached = readCache();
    return (
      <ErrorState
        error={state.error || ""}
        isOnline={isOnline}
        attempt={state.attempt}
        onRetry={() => {
          dispatch({ type: "FETCH_RETRY" });
          void fetchHomeData(false);
        }}
        hasCachedData={!!cached}
        onUseCache={handleUseCache}
      />
    );
  }

  /* ==========================================================================
   *  RENDER: LOADING STATE (no data yet)
   *  ========================================================================== */
  if (state.status === "loading" && !state.data) {
    return <HomeSkeleton />;
  }

  /* ==========================================================================
   *  RENDER: MAIN
   *  ========================================================================== */
  const data = memoizedData || {};

  return (
    <>
      {/* ==================================================================
       *  STALE BANNER
       * ================================================================== */}
      <AnimatePresence>
        {(state.status === "stale" || state.isRefreshing) && (
          <StaleBanner
            isRefreshing={state.isRefreshing}
            onRefresh={handleManualRefresh}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          {/* ============================================================
           *  SECTION 1: HERO
           *  ============================================================ */}
          <SectionBoundary name="Hero">
            <Hero />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 2: NOTICE BOARD
           *  ============================================================ */}
          <SectionBoundary name="Notice Board">
            <NoticeBoard notices={data?.latestNotices || []} />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 3: STATS
           *  ============================================================ */}
          <SectionBoundary name="Stats">
            <Stats />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 4: CHAIRMAN
           *  ============================================================ */}
          <SectionBoundary name="Chairman">
            <Chairman data={data?.chairman} />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 5: PRINCIPAL
           *  ============================================================ */}
          <SectionBoundary name="Principal">
            <Principal data={data?.principal} />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 6: VICE PRINCIPAL
           *  ============================================================ */}
          <SectionBoundary name="Vice Principal">
            <VicePrincipal data={data?.vicePrincipal} />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 7: TEACHERS
           *  ============================================================ */}
          <SectionBoundary name="Faculty">
            <TeachersSection teachers={data?.teachers || []} />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 8: GOVERNING INFO
           *  ============================================================ */}
          <SectionBoundary name="About">
            <GoverningInfo about={data?.about} />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 9: HOW WE WORK
           *  ============================================================ */}
          <SectionBoundary name="How We Work">
            <HowWeWork />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 10: TRUST
           *  ============================================================ */}
          <SectionBoundary name="Trust">
            <TrustSection reasons={data?.trustReasons || []} />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 11: GALLERY
           *  ============================================================ */}
          <SectionBoundary name="Gallery">
            <GalleryPreview notices={data?.latestNotices || []} />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 12: ACHIEVEMENTS
           *  ============================================================ */}
          <SectionBoundary name="Achievements">
            <Achievements stats={data?.stats} />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 13: UPCOMING EVENTS
           *  ============================================================ */}
          <SectionBoundary name="Events">
            <UpcomingEvents events={data?.upcomingEvents || []} />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 14: TESTIMONIALS
           *  ============================================================ */}
          <SectionBoundary name="Testimonials">
            <Testimonials testimonials={data?.testimonials || []} />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 15: PARTNERS
           *  ============================================================ */}
          <SectionBoundary name="Partners">
            <Partners />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 16: BLOG
           *  ============================================================ */}
          <SectionBoundary name="Blog">
            <BlogPreview articles={data?.latestArticles || []} />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 17: FAQ
           *  ============================================================ */}
          <SectionBoundary name="FAQ">
            <FAQ faqs={data?.faqs || []} />
          </SectionBoundary>

          {/* ============================================================
           *  SECTION 18: CTA
           *  ============================================================ */}
          <SectionBoundary name="Call to Action">
            <CTA />
          </SectionBoundary>

          {/* ============================================================
           *  FLOATING REFRESH BUTTON
           *  ============================================================ */}
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.5, duration: 0.4, ease: EASE }}
            onClick={handleManualRefresh}
            disabled={state.isRefreshing}
            className="fixed bottom-8 left-8 z-40 group w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 hover:from-amber-500 hover:to-amber-600 text-white grid place-items-center shadow-2xl shadow-amber-500/30 hover:shadow-amber-500/50 hover:-translate-y-1 transition-all duration-300 disabled:opacity-60"
            aria-label="Refresh homepage data"
            title="Refresh homepage data"
          >
            <RefreshCw
              className={`h-5 w-5 group-hover:rotate-180 transition-transform duration-700 ${
                state.isRefreshing ? "animate-spin" : ""
              }`}
              strokeWidth={2.5}
            />
          </motion.button>

          {/* ============================================================
           *  FOOTER CREDIT STRIP
           *  ============================================================ */}
          <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-6 mt-4">
            <div className="relative flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] opacity-50">
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="h-3 w-3" strokeWidth={2.5} />
                {SCHOOL.name}
              </span>
              <span className="w-1 h-1 rounded-full bg-[var(--fg-muted)] opacity-40" />
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  className="h-3 w-3 text-emerald-500"
                  strokeWidth={2.5}
                />
                EIIN {SCHOOL.eiin}
              </span>
              <span className="w-1 h-1 rounded-full bg-[var(--fg-muted)] opacity-40" />
              <span className="inline-flex items-center gap-1.5">
                <Building2
                  className="h-3 w-3 text-amber-500"
                  strokeWidth={2.5}
                />
                Est. {SCHOOL.established}
              </span>
              <span className="w-1 h-1 rounded-full bg-[var(--fg-muted)] opacity-40" />
              <span className="inline-flex items-center gap-1.5">
                <Sparkles
                  className="h-3 w-3 text-brand-500"
                  strokeWidth={2.5}
                />
                Aurum Prime Edition
              </span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}