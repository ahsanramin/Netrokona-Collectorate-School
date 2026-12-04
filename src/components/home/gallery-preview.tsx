"use client";

/* ============================================================================
 * NETROKONA COLLECTORATE SCHOOL — HOMEPAGE GALLERY + NOTICE BOARD
 * Large slow one-by-one photo slideshow with a compact notice panel,
 * inspired by the reference layout supplied by the project owner.
 * Language: 100% English
 * ========================================================================== */

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Camera,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  Megaphone,
  Pause,
  Play,
  Sparkles,
  X,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { api, extractArray } from "@/lib/api";

export interface GalleryPreviewImage {
  _id: string;
  title: string;
  image: string;
  caption?: string;
  category?: string;
  createdAt?: string;
}

export interface GalleryPreviewNotice {
  _id?: string;
  id?: string;
  title?: string;
  category?: string;
  featured?: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface GalleryPreviewProps {
  notices?: readonly GalleryPreviewNotice[] | null;
  autoplayMs?: number;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const DEFAULT_AUTOPLAY_MS = 6500;

const FALLBACK_IMAGES: GalleryPreviewImage[] = [
  {
    _id: "fallback-club-inauguration",
    title: "Club Inauguration Ceremony",
    caption:
      "Teachers and guests at the inauguration of the school science, language, debate and cultural clubs.",
    category: "Events",
    image:
      "https://i.ibb.co.com/DH1WDMGb/netrokona-collectorate-school-photo-1.jpg",
  },
  {
    _id: "fallback-club-group",
    title: "Club Inauguration Group Photo",
    caption:
      "A memorable group photograph from the school club inauguration ceremony.",
    category: "Events",
    image:
      "https://i.ibb.co.com/hRVHTmz4/netrokona-collectorate-school-photo-2.jpg",
  },
  {
    _id: "fallback-classroom-address",
    title: "Classroom Address to Students",
    caption:
      "Students listening attentively during an address in their classroom.",
    category: "Classrooms",
    image:
      "https://i.ibb.co.com/4whst2tj/netrokona-collectorate-school-photo-3.jpg",
  },
  {
    _id: "fallback-students-classroom",
    title: "Students in the Classroom",
    caption:
      "Netrokona Collectorate School students gathered together in class.",
    category: "Students",
    image:
      "https://i.ibb.co.com/yHwTZ7G/netrokona-collectorate-school-photo-4.jpg",
  },
  {
    _id: "fallback-classroom-celebration",
    title: "Classroom Celebration",
    caption: "Teachers at a decorated classroom celebration.",
    category: "Events",
    image:
      "https://i.ibb.co.com/84g82vs7/netrokona-collectorate-school-photo-5.jpg",
  },
  {
    _id: "fallback-students-writing",
    title: "Students Writing in Class",
    caption: "Focused students completing their classwork.",
    category: "Classrooms",
    image:
      "https://i.ibb.co.com/vv6M81Ts/netrokona-collectorate-school-photo-6.jpg",
  },
];

const NOTICE_COLORS = [
  "from-blue-600 to-blue-500 shadow-blue-500/30",
  "from-emerald-600 to-emerald-500 shadow-emerald-500/30",
  "from-orange-500 to-amber-500 shadow-orange-500/30",
  "from-rose-600 to-rose-500 shadow-rose-500/30",
  "from-violet-600 to-purple-500 shadow-violet-500/30",
];

function noticeDateParts(value?: string | Date) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) {
    return { day: "--", month: "NEW", full: "School update" };
  }
  return {
    day: date.toLocaleDateString("en-GB", { day: "2-digit" }),
    month: date
      .toLocaleDateString("en-GB", { month: "short" })
      .toUpperCase(),
    full: date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
  };
}

function Lightbox({
  images,
  index,
  onClose,
  onPrev,
  onNext,
}: {
  images: GalleryPreviewImage[];
  index: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const img = images[index];
  if (!img) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 p-4 backdrop-blur-2xl sm:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={img.title || "Gallery photo"}
    >
      <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between p-4 sm:p-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-white backdrop-blur-xl">
          <Camera className="h-3.5 w-3.5" />
          {index + 1} / {images.length}
        </span>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onClose();
          }}
          aria-label="Close gallery photo"
          className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-xl transition hover:scale-110 hover:bg-white/20"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onPrev();
        }}
        aria-label="Previous gallery photo"
        className="absolute left-2 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-xl transition hover:scale-110 hover:bg-white/25 sm:left-6"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onNext();
        }}
        aria-label="Next gallery photo"
        className="absolute right-2 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-xl transition hover:scale-110 hover:bg-white/25 sm:right-6"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      <AnimatePresence mode="wait">
        <motion.figure
          key={img._id}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="relative aspect-[16/10] w-full max-w-5xl overflow-hidden rounded-[2rem] bg-black shadow-2xl ring-1 ring-white/10"
          onClick={(event) => event.stopPropagation()}
        >
          <Image
            src={img.image}
            alt={img.title || "Gallery photo"}
            fill
            sizes="90vw"
            className="object-contain"
            priority
            unoptimized
          />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-5 sm:p-7">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/65">
              Netrokona Collectorate School
            </p>
            <p className="mt-1 text-lg font-black text-white sm:text-2xl">
              {img.title || "Capturing the Moment"}
            </p>
            {img.caption ? (
              <p className="mt-1 max-w-3xl text-sm font-medium text-white/75">
                {img.caption}
              </p>
            ) : null}
          </figcaption>
        </motion.figure>
      </AnimatePresence>
    </motion.div>
  );
}

export function GalleryPreview({
  notices = [],
  autoplayMs = DEFAULT_AUTOPLAY_MS,
}: GalleryPreviewProps) {
  const reduceMotion = Boolean(useReducedMotion());
  const [remoteImages, setRemoteImages] = useState<GalleryPreviewImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadGallery() {
      try {
        const response = await api.get<unknown>("/api/gallery?limit=500");
        const loaded = extractArray<GalleryPreviewImage>(response).filter(
          (item) => item?.image,
        );
        if (!cancelled) setRemoteImages(loaded);
      } catch {
        if (!cancelled) setRemoteImages([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadGallery();
    return () => {
      cancelled = true;
    };
  }, []);

  const images = useMemo(
    () => (remoteImages.length > 0 ? remoteImages : FALLBACK_IMAGES),
    [remoteImages],
  );
  const safeCurrent = Math.min(current, Math.max(images.length - 1, 0));
  const active = images[safeCurrent];
  const visibleNotices = useMemo(
    () => [...(notices || [])].slice(0, 5),
    [notices],
  );

  const goTo = useCallback(
    (index: number) => {
      if (images.length === 0) return;
      const next = (index + images.length) % images.length;
      setDirection(next >= safeCurrent ? 1 : -1);
      setCurrent(next);
    },
    [images.length, safeCurrent],
  );
  const goNext = useCallback(() => {
    setDirection(1);
    setCurrent((index) => (index + 1) % images.length);
  }, [images.length]);
  const goPrev = useCallback(() => {
    setDirection(-1);
    setCurrent((index) => (index - 1 + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    setCurrent(0);
  }, [images.length]);

  useEffect(() => {
    if (
      reduceMotion ||
      !isPlaying ||
      isHovered ||
      isFocused ||
      lightboxIndex !== null ||
      images.length <= 1 ||
      autoplayMs <= 0
    ) {
      return;
    }
    const timer = window.setInterval(goNext, autoplayMs);
    return () => window.clearInterval(timer);
  }, [
    autoplayMs,
    goNext,
    images.length,
    isFocused,
    isHovered,
    isPlaying,
    lightboxIndex,
    reduceMotion,
    safeCurrent,
  ]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxIndex(null);
      if (event.key === "ArrowLeft") {
        setLightboxIndex(
          (index) =>
            index === null
              ? null
              : (index - 1 + images.length) % images.length,
        );
      }
      if (event.key === "ArrowRight") {
        setLightboxIndex((index) =>
          index === null ? null : (index + 1) % images.length,
        );
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [images.length, lightboxIndex]);

  if (loading) {
    return (
      <section className="relative overflow-hidden bg-[var(--bg)] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <Skeleton className="mb-8 h-14 w-2/3 max-w-2xl rounded-2xl" />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
            <Skeleton className="aspect-[16/10] rounded-[2rem]" />
            <Skeleton className="min-h-[420px] rounded-[2rem]" />
          </div>
        </div>
      </section>
    );
  }

  if (!active) return null;

  return (
    <section className="relative overflow-hidden bg-[var(--bg)] py-20 lg:py-28">
      <div className="pointer-events-none absolute left-1/4 top-0 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-[var(--primary)]/[0.07] blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-[520px] w-[520px] translate-x-1/2 rounded-full bg-amber-500/[0.07] blur-[130px]" />

      <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, ease: EASE }}
            className="max-w-2xl"
          >
            <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-[var(--primary)]/25 bg-[var(--card)]/70 px-3.5 py-1.5 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--primary)]">
                School Gallery
              </span>
              <span className="h-3 w-px bg-[var(--border)]" />
              <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)]">
                <ImageIcon className="h-3 w-3" />
                {images.length} Photos
              </span>
            </div>
            <h2 className="font-display text-4xl font-black leading-[1.05] tracking-tight lg:text-6xl">
              Life at <span className="gradient-text">Netrokona Collectorate.</span>
            </h2>
            <p className="mt-4 text-base font-medium leading-relaxed text-[var(--fg-muted)] lg:text-lg">
              Our campus moments now move slowly, one photograph at a time,
              beside the latest school notices.
            </p>
          </motion.div>

          <Link
            href="/gallery"
            className="group inline-flex h-12 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)]/70 px-5 text-xs font-black uppercase tracking-[0.14em] backdrop-blur-md transition hover:border-[var(--primary)]/50 hover:text-[var(--primary)]"
          >
            View Full Gallery
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(330px,1fr)]">
          {/* Large slow slideshow */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, ease: EASE }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="group relative min-h-[430px] overflow-hidden rounded-[2rem] bg-[#020617] shadow-2xl shadow-black/20 ring-1 ring-black/10 sm:min-h-[540px] lg:min-h-[620px]"
            aria-roledescription="carousel"
            aria-label="Netrokona Collectorate School gallery slideshow"
          >
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.button
                key={`${active._id}-${active.image}`}
                type="button"
                custom={direction}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, x: direction * 70, scale: 1.045 }
                }
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={
                  reduceMotion
                    ? undefined
                    : { opacity: 0, x: direction * -55, scale: 1.02 }
                }
                transition={{ duration: reduceMotion ? 0 : 1.15, ease: EASE }}
                onClick={() => setLightboxIndex(safeCurrent)}
                className="absolute inset-0 block h-full w-full cursor-zoom-in text-left"
                aria-label={`Open gallery photo: ${active.title || "School moment"}`}
              >
                <motion.span
                  animate={
                    reduceMotion
                      ? undefined
                      : { scale: [1, 1.045], x: [0, direction * -8] }
                  }
                  transition={{
                    duration: Math.max(autoplayMs / 1000, 5),
                    ease: "linear",
                  }}
                  className="absolute inset-0 block"
                >
                  <Image
                    src={active.image}
                    alt={active.title || "Netrokona Collectorate School gallery photo"}
                    fill
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    quality={92}
                    unoptimized
                    className="object-cover saturate-[1.06] contrast-[1.03]"
                  />
                </motion.span>
              </motion.button>
            </AnimatePresence>

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/10" />
            <div className="pointer-events-none absolute inset-3 rounded-[1.65rem] border border-white/15 sm:inset-4" />

            <div className="absolute left-5 top-5 z-20 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3.5 py-2 text-[10px] font-black uppercase tracking-[0.16em] text-white backdrop-blur-xl sm:left-7 sm:top-7">
              <Camera className="h-3.5 w-3.5 text-[#EED47F]" />
              {active.category || "School Moment"}
              <span className="h-3 w-px bg-white/25" />
              {String(safeCurrent + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
            </div>

            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous gallery image"
              className="absolute left-4 top-1/2 z-20 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white text-[#07111F] shadow-2xl transition hover:scale-110 sm:left-6"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next gallery image"
              className="absolute right-4 top-1/2 z-20 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white text-[#07111F] shadow-2xl transition hover:scale-110 sm:right-6"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            <div className="absolute inset-x-0 bottom-0 z-20 p-6 pb-16 sm:p-9 sm:pb-20">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`caption-${active._id}`}
                  initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -12 }}
                  transition={{ duration: reduceMotion ? 0 : 0.55, ease: EASE }}
                  className="max-w-3xl"
                  aria-live="polite"
                >
                  <h3 className="text-2xl font-black leading-tight tracking-tight text-white drop-shadow-lg sm:text-4xl">
                    {active.title || "Capturing the Moment"}
                  </h3>
                  {active.caption ? (
                    <p className="mt-2 line-clamp-2 max-w-2xl text-sm font-medium leading-relaxed text-white/82 sm:text-base">
                      {active.caption}
                    </p>
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="absolute inset-x-0 bottom-0 z-30 flex items-center gap-3 px-6 pb-5 sm:px-9 sm:pb-7">
              {!reduceMotion && images.length > 1 ? (
                <button
                  type="button"
                  onClick={() => setIsPlaying((value) => !value)}
                  aria-label={isPlaying ? "Pause gallery slideshow" : "Play gallery slideshow"}
                  aria-pressed={!isPlaying}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/25 bg-white/12 text-white backdrop-blur-xl transition hover:bg-white/22"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" fill="currentColor" />
                  ) : (
                    <Play className="h-4 w-4" fill="currentColor" />
                  )}
                </button>
              ) : null}

              <div className="flex flex-1 items-center justify-center gap-2" aria-label="Choose gallery image">
                {images.map((image, index) => {
                  const isActive = index === safeCurrent;
                  return (
                    <button
                      key={image._id}
                      type="button"
                      onClick={() => goTo(index)}
                      aria-label={`Show gallery image ${index + 1}: ${image.title || "School moment"}`}
                      aria-current={isActive}
                      className={`relative h-1.5 overflow-hidden rounded-full transition-all duration-500 ${
                        isActive ? "w-14 bg-white/30" : "w-3 bg-white/35 hover:w-6 hover:bg-white/65"
                      }`}
                    >
                      {isActive ? (
                        reduceMotion || !isPlaying || isHovered || isFocused ? (
                          <span className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-[#C9A227]" />
                        ) : (
                          <motion.span
                            key={`gallery-progress-${safeCurrent}`}
                            initial={{ x: "-100%" }}
                            animate={{ x: "0%" }}
                            transition={{ duration: autoplayMs / 1000, ease: "linear" }}
                            className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-[#C9A227]"
                          />
                        )
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <span className="hidden shrink-0 text-[10px] font-black uppercase tracking-[0.16em] text-white/65 sm:block">
                Slow slideshow
              </span>
            </div>
          </motion.div>

          {/* Notice board panel */}
          <motion.aside
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, delay: 0.12, ease: EASE }}
            className="flex min-h-[520px] flex-col overflow-hidden rounded-[2rem] border border-[var(--border)] bg-[var(--card)] shadow-2xl shadow-black/10 lg:min-h-[620px]"
            aria-label="Latest school notices"
          >
            <div className="relative overflow-hidden bg-gradient-to-r from-[#123B7A] via-[#0B2F66] to-[#071F45] px-6 py-5 text-white">
              <div className="absolute -right-10 -top-16 h-40 w-40 rounded-full bg-[#C9A227]/25 blur-3xl" />
              <div className="relative flex items-center justify-between gap-4">
                <h3 className="flex items-center gap-3 text-xl font-black tracking-tight">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/12 ring-1 ring-inset ring-white/15">
                    <Megaphone className="h-5 w-5" />
                  </span>
                  Notice Board
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]" />
                </h3>
                <Link
                  href="/notices"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-2 text-xs font-black ring-1 ring-inset ring-white/15 transition hover:bg-white/20"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-[#C9A227] via-emerald-400 to-transparent" />
            </div>

            <div className="flex flex-1 flex-col divide-y divide-[var(--border)]">
              {visibleNotices.length > 0 ? (
                visibleNotices.map((notice, index) => {
                  const date = noticeDateParts(notice.createdAt || notice.updatedAt);
                  const id = notice._id || notice.id;
                  const href = id ? `/notices/${id}` : "/notices";
                  return (
                    <Link
                      key={id || `${notice.title}-${index}`}
                      href={href}
                      className="group flex flex-1 items-center gap-4 px-5 py-4 transition hover:bg-[var(--bg-soft)] sm:px-6"
                    >
                      <span
                        className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-center text-white shadow-lg ${NOTICE_COLORS[index % NOTICE_COLORS.length]}`}
                      >
                        <span>
                          <span className="block text-2xl font-black leading-none">{date.day}</span>
                          <span className="mt-1 block text-[9px] font-black uppercase tracking-[0.16em] text-white/85">
                            {date.month}
                          </span>
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 text-base font-black leading-snug tracking-tight text-[var(--fg)] transition group-hover:text-[var(--primary)]">
                          {notice.title || "School Notice"}
                        </span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--fg-muted)]">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="h-3.5 w-3.5" />
                            {date.full}
                          </span>
                          {notice.featured ? (
                            <span className="rounded-md bg-rose-500 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[0.12em] text-white">
                              New
                            </span>
                          ) : null}
                        </span>
                      </span>
                      <ChevronRight className="h-5 w-5 shrink-0 text-[var(--fg-muted)] transition group-hover:translate-x-1 group-hover:text-[var(--primary)]" />
                    </Link>
                  );
                })
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center px-8 py-14 text-center">
                  <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)]">
                    <Megaphone className="h-7 w-7" />
                  </span>
                  <h4 className="mt-5 text-lg font-black tracking-tight">
                    No notices published yet
                  </h4>
                  <p className="mt-2 max-w-xs text-sm font-medium leading-relaxed text-[var(--fg-muted)]">
                    New school notices will appear here as soon as they are published.
                  </p>
                  <Link
                    href="/notices"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-5 py-3 text-xs font-black uppercase tracking-[0.13em] text-white transition hover:opacity-90"
                  >
                    Open Notice Board
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>
          </motion.aside>
        </div>

        <AnimatePresence>
          {lightboxIndex !== null ? (
            <Lightbox
              images={images}
              index={lightboxIndex}
              onClose={() => setLightboxIndex(null)}
              onPrev={() =>
                setLightboxIndex(
                  (index) =>
                    index === null
                      ? null
                      : (index - 1 + images.length) % images.length,
                )
              }
              onNext={() =>
                setLightboxIndex((index) =>
                  index === null ? null : (index + 1) % images.length,
                )
              }
            />
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  );
}

export default GalleryPreview;
