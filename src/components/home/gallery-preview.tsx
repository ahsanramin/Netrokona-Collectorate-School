"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence, useMotionValue, useSpring, useMotionTemplate } from "framer-motion";
import {
  ArrowRight,
  Camera,
  Maximize2,
  Sparkles,
  X,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, extractArray } from "@/lib/api";

type GalleryImage = {
  _id: string;
  title: string;
  image: string;
};

const EASE = [0.22, 1, 0.36, 1] as const;

/* =========================================================
   SPOTLIGHT TILE (single grid item)
   ========================================================= */
function GalleryTile({
  img,
  index,
  total,
  isFeatured,
  onOpen,
}: {
  img: GalleryImage;
  index: number;
  total: number;
  isFeatured: boolean;
  onOpen: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const sx = useSpring(mx, { stiffness: 180, damping: 25, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 180, damping: 25, mass: 0.4 });
  const spotlight = useMotionTemplate`radial-gradient(400px circle at ${sx}px ${sy}px, rgba(255,255,255,0.14), transparent 70%)`;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };
  const handleLeave = () => {
    mx.set(-400);
    my.set(-400);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 24, rotateX: -6 }}
      whileInView={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.05, duration: 0.7, ease: EASE }}
      style={{ perspective: 1200 }}
      className={`relative group cursor-pointer ${isFeatured ? "col-span-2 row-span-2" : "col-span-1 row-span-1"}`}
    >
      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        onClick={onOpen}
        className="relative rounded-[2rem] overflow-hidden h-full border border-[var(--border)] bg-[var(--card)] ring-1 ring-inset ring-white/[0.04] hover:border-[var(--primary)]/40 hover:shadow-2xl hover:shadow-black/[0.18] transition-all duration-500"
      >
        {/* Cursor spotlight */}
        <motion.div
          aria-hidden
          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10"
          style={{ background: spotlight }}
        />

        {/* Top hairline */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.14] to-transparent z-30 pointer-events-none" />

        {/* Image */}
        <Image
          src={img.image}
          alt={img.title || `Gallery Preview ${index + 1}`}
          fill
          sizes={
            isFeatured
              ? "(max-width: 768px) 100vw, 50vw"
              : "(max-width: 768px) 50vw, 25vw"
          }
          className="object-cover group-hover:scale-[1.08] transition-transform duration-[900ms] ease-out"
        />

        {/* Bottom-heavy gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-60 group-hover:opacity-90 transition-opacity duration-500 pointer-events-none" />

        {/* Ghost index badge (top-left) */}
        <div className="absolute top-3 left-3 z-20">
          <div className="px-2 py-0.5 rounded-md bg-black/40 backdrop-blur-md border border-white/15 text-white text-[10px] font-black uppercase tracking-[0.16em] ring-1 ring-inset ring-white/10">
            {String(index + 1).padStart(2, "0")}
          </div>
        </div>

        {/* Camera badge (top-right, on hover) */}
        <div className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-black/40 backdrop-blur-md border border-white/15 ring-1 ring-inset ring-white/10 grid place-items-center opacity-0 group-hover:opacity-100 transition-all duration-500 z-20">
          <Camera className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
        </div>

        {/* Bottom overlay (title + expand) */}
        <div className="absolute inset-0 p-4 sm:p-5 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-opacity duration-500 translate-y-4 group-hover:translate-y-0 z-20">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/70 mb-1">
                NCS Campus
              </p>
              <p className="text-white font-bold text-base sm:text-lg leading-tight line-clamp-1 tracking-tight drop-shadow-lg">
                {img.title || "Capturing the Moment"}
              </p>
            </div>

            <div className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-xl border border-white/25 ring-1 ring-inset ring-white/20 grid place-items-center shrink-0 shadow-lg shadow-black/20 group-hover:scale-110 transition-transform duration-300">
              <Maximize2 className="h-4 w-4 text-white" strokeWidth={2.5} />
            </div>
          </div>
        </div>

        {/* Animated base accent */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/0 to-transparent group-hover:via-brand-500/60 transition-all duration-500 z-20" />
      </div>
    </motion.div>
  );
}

/* =========================================================
   LIGHTBOX
   ========================================================= */
function Lightbox({
  images,
  index,
  onClose,
  onPrev,
  onNext,
}: {
  images: GalleryImage[];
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
      transition={{ duration: 0.3, ease: EASE }}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-8 bg-black/80 backdrop-blur-2xl"
      onClick={onClose}
    >
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 p-4 sm:p-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 ring-1 ring-inset ring-white/10 text-white text-[10px] font-black uppercase tracking-[0.18em]">
          <Camera className="h-3 w-3" strokeWidth={2.5} />
          {index + 1} / {images.length}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          aria-label="Close"
          className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 ring-1 ring-inset ring-white/10 grid place-items-center text-white hover:bg-white/20 hover:scale-110 transition-all duration-300"
        >
          <X className="h-5 w-5" strokeWidth={2.5} />
        </button>
      </div>

      {/* Prev */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        aria-label="Previous"
        className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 ring-1 ring-inset ring-white/10 grid place-items-center text-white hover:bg-white/25 hover:scale-110 transition-all duration-300"
      >
        <ChevronLeft className="h-6 w-6" strokeWidth={2.5} />
      </button>

      {/* Next */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        aria-label="Next"
        className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 ring-1 ring-inset ring-white/10 grid place-items-center text-white hover:bg-white/25 hover:scale-110 transition-all duration-300"
      >
        <ChevronRight className="h-6 w-6" strokeWidth={2.5} />
      </button>

      {/* Image */}
      <AnimatePresence mode="wait">
        <motion.div
          key={img._id}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="relative max-w-5xl w-full aspect-[16/10] rounded-[2rem] overflow-hidden bg-black ring-1 ring-white/10 shadow-2xl shadow-black/50"
          onClick={(e) => e.stopPropagation()}
        >
          <Image
            src={img.image}
            alt={img.title || "Gallery photo"}
            fill
            sizes="90vw"
            className="object-contain"
            priority
          />

          {/* Caption bar */}
          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-white/60 mb-1">
              Netrakona Collectorate School
            </p>
            <p className="text-white font-bold text-base sm:text-xl tracking-tight">
              {img.title || "Capturing the Moment"}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

/* =========================================================
   MAIN
   ========================================================= */
export function GalleryPreview() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  /* ---- Fetch ---- */
  useEffect(() => {
    async function loadGallery() {
      try {
        const r = await api.get<any>("/api/gallery?limit=500");
        setImages(extractArray<GalleryImage>(r));
      } catch (err) {
        console.error("Failed to load gallery:", err);
      } finally {
        setLoading(false);
      }
    }
    void loadGallery();
  }, []);

  /* ---- Keyboard nav + body scroll lock ---- */
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const goPrev = useCallback(() => {
    setLightboxIndex((i) => (i === null ? null : (i - 1 + images.length) % images.length));
  }, [images.length]);
  const goNext = useCallback(() => {
    setLightboxIndex((i) => (i === null ? null : (i + 1) % images.length));
  }, [images.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIndex, closeLightbox, goPrev, goNext]);

  /* =========================================
     LOADING STATE
     ========================================= */
  if (loading) {
    return (
      <section className="relative py-24 lg:py-32 overflow-hidden bg-[var(--bg)]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-500/[0.05] rounded-full blur-[120px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 lg:px-8">
          <div className="mb-16">
            <Skeleton className="h-7 w-40 rounded-full mb-6" />
            <Skeleton className="h-14 w-2/3 max-w-2xl rounded-xl mb-4" />
            <Skeleton className="h-5 w-1/2 max-w-lg rounded-lg" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[200px] sm:auto-rows-[250px] gap-4 lg:gap-6">
            <div className="col-span-2 row-span-2 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-md overflow-hidden">
              <Skeleton className="h-full w-full rounded-none" />
            </div>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={`a-${i}`} className="rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-md overflow-hidden">
                <Skeleton className="h-full w-full rounded-none" />
              </div>
            ))}
            <div className="col-span-2 row-span-2 rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-md overflow-hidden">
              <Skeleton className="h-full w-full rounded-none" />
            </div>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={`b-${i}`} className="rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/40 backdrop-blur-md overflow-hidden">
                <Skeleton className="h-full w-full rounded-none" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!images || images.length === 0) return null;

  const visible = images.slice(0, 10);
  const headline = ["Life", "at", "Netrakona", "Collectorate."];

  return (
    <section className="relative py-24 lg:py-32 overflow-hidden bg-[var(--bg)]">
      {/* ============ AMBIENT BACKGROUND ============ */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 w-[520px] h-[520px] bg-[var(--primary)]/[0.06] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 w-[520px] h-[520px] bg-amber-500/[0.06] rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-brand-500/[0.04] rounded-full blur-[140px] pointer-events-none" />

      <div
        className="absolute inset-0 opacity-[0.35] pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, var(--border) 1px, transparent 0)",
          backgroundSize: "32px 32px",
          maskImage:
            "radial-gradient(ellipse 65% 65% at 50% 50%, #000 30%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 65% 65% at 50% 50%, #000 30%, transparent 100%)",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 lg:px-8">
        {/* ============ HEADER ============ */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EASE }}
            className="max-w-2xl"
          >
            {/* Eyebrow with live dot */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[var(--card)]/70 backdrop-blur-md border border-[var(--primary)]/25 ring-1 ring-inset ring-white/[0.04] mb-5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
              </span>
              <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" strokeWidth={2.5} />
              <span className="text-[10px] font-black text-[var(--primary)] uppercase tracking-[0.2em]">
                Our Moments
              </span>
              <span className="w-px h-3 bg-[var(--border)]" />
              <span className="inline-flex items-center gap-1 text-[10px] font-black text-[var(--fg-muted)] uppercase tracking-[0.14em]">
                <ImageIcon className="h-3 w-3" strokeWidth={2.5} />
                {images.length} Photos
              </span>
            </div>

            {/* Word-by-word headline */}
            <h2 className="text-4xl lg:text-6xl font-black font-display tracking-tight leading-[1.05]">
              {headline.map((w, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
                  whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 + i * 0.06, duration: 0.6, ease: EASE }}
                  className={
                    i >= 2
                      ? "gradient-text inline-block"
                      : "inline-block"
                  }
                >
                  {w}
                  {i < headline.length - 1 ? "\u00A0" : ""}
                </motion.span>
              ))}
            </h2>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4, duration: 0.6, ease: EASE }}
              className="mt-4 text-base lg:text-lg text-[var(--fg-muted)] font-medium leading-relaxed"
            >
              Explore our vibrant campus, classrooms, and the joyful moments that
              define the NCS community — the only secondary school run by the
              Netrokona District Administration.
            </motion.p>

            {/* Ornament divider */}
            <motion.svg
              width="120"
              height="16"
              viewBox="0 0 120 16"
              className="mt-6"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
            >
              <motion.line
                x1="0"
                y1="8"
                x2="50"
                y2="8"
                stroke="currentColor"
                strokeWidth="1.5"
                className="text-[var(--border)]"
                variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1 } }}
                transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
              />
              <motion.circle
                cx="60"
                cy="8"
                r="3"
                className="fill-[var(--primary)]"
                variants={{ hidden: { scale: 0 }, show: { scale: 1 } }}
                transition={{ duration: 0.4, delay: 0.9, ease: EASE }}
              />
              <motion.line
                x1="70"
                y1="8"
                x2="120"
                y2="8"
                stroke="currentColor"
                strokeWidth="1.5"
                className="text-[var(--border)]"
                variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1 } }}
                transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
              />
            </motion.svg>
          </motion.div>

          {/* View all CTA */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <motion.div
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
            >
              <Link href="/gallery">
                <Button
                  variant="outline"
                  size="lg"
                  className="relative rounded-xl font-bold group bg-[var(--card)]/70 backdrop-blur-md border-[var(--border)] hover:border-[var(--primary)]/50 hover:text-[var(--primary)] hover:shadow-lg hover:shadow-black/[0.04] transition-all duration-300 ring-1 ring-inset ring-white/[0.04] overflow-hidden text-[12px] uppercase tracking-[0.14em]"
                >
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />
                  <div className="absolute -top-6 -right-6 w-16 h-16 bg-brand-500/[0.12] rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />
                  <span className="relative">View Full Gallery</span>
                  <ArrowRight
                    className="relative h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform duration-300"
                    strokeWidth={2.5}
                  />
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* ============ BENTO GRID ============ */}
        <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[200px] sm:auto-rows-[250px] gap-4 lg:gap-6">
          {visible.map((img, i) => (
            <GalleryTile
              key={img._id}
              img={img}
              index={i}
              total={visible.length}
              isFeatured={i === 0 || i === 5}
              onOpen={() => setLightboxIndex(i)}
            />
          ))}
        </div>

        {/* ============ LIGHTBOX ============ */}
        <AnimatePresence>
          {lightboxIndex !== null && (
            <Lightbox
              images={visible}
              index={lightboxIndex}
              onClose={closeLightbox}
              onPrev={goPrev}
              onNext={goNext}
            />
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}