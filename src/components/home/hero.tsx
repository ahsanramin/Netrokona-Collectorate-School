"use client";

/* Aurum Prime X component layer — premium navy, emerald, gold and cream design. */

/* ============================================================================
 * NETROKONA COLLECTORATE SCHOOL — PREMIUM HERO BANNER
 * ----------------------------------------------------------------------------
 * Institution : Netrokona Collectorate School (EIIN 138346 · Established 2016)
 * Identity    : The only secondary school run by the Netrokona District
 *               Administration
 * Motto       : Knowledge · Discipline · Service
 * Language    : 100% English
 * Banners     : Three official school photographs supplied by the project owner
 * Design      : Aurum Prime X — deep navy, emerald, antique gold and warm cream
 * Motion      : Ken Burns imagery, character reveals, aurora light, particles,
 *               crest drawing, pointer spotlight, swipe and keyboard controls
 *
 * Existing usage remains valid:
 *   <Hero />
 * ========================================================================== */

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type TouchEvent,
} from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Facebook,
  GraduationCap,
  Landmark,
  MapPin,
  Pause,
  Play,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

/* ============================================================================
 * TYPES
 * ========================================================================== */

export interface HeroSlide {
  id: string | number;
  image: string;
  badge: string;
  titleWords: string[];
  highlight: string;
  titleWords2: string[];
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  secondaryText?: string;
  secondaryLink?: string;
  imageAlt?: string;
  imagePosition?: string;
  chapter?: string;
  caption?: string;
}

export interface HeroProps {
  slides?: HeroSlide[];
  bannerImage?: string;
  secondaryImage?: string;
  tertiaryImage?: string;
  images?: readonly string[];
  className?: string;
  autoplayMs?: number;
  admissionsHref?: string;
  aboutHref?: string;
  clubsHref?: string;
  facebookHref?: string;
  showStats?: boolean;
  showThumbnails?: boolean;
}

interface HeroStat {
  icon: LucideIcon;
  value: string;
  label: string;
  accent: string;
  background: string;
}

/* ============================================================================
 * CONSTANTS
 * ========================================================================== */

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const HERO_IMAGE_1 =
  "https://i.ibb.co.com/HpqZbmx7/Whats-App-Image-2026-12-03-at-21-18-09.jpg";

export const HERO_IMAGE_2 =
  "https://i.ibb.co.com/DH1WDMGb/netrokona-collectorate-school-photo-1.jpg";

export const HERO_IMAGE_3 =
  "https://i.ibb.co.com/7xsgCQCG/netrokona-collectorate-school-photo-3.jpg";

export const HERO_BANNER_IMAGE = HERO_IMAGE_1;
export const HERO_SECONDARY_IMAGE = HERO_IMAGE_2;
export const HERO_TERTIARY_IMAGE = HERO_IMAGE_3;

export const HERO_IMAGES = [
  HERO_IMAGE_1,
  HERO_IMAGE_2,
  HERO_IMAGE_3,
] as const;

const SCHOOL = {
  name: "Netrokona Collectorate School",
  shortName: "Netrokona Collectorate",
  eiin: "138346",
  established: "2016",
  motto: "Knowledge · Discipline · Service",
  location: "Old Collectorate Premises, Netrokona Sadar",
  facebook:
    "https://www.facebook.com/p/Netrakona-Collectorate-School-100063856718814/",
} as const;

function createDefaultSlides(
  images: readonly string[],
  admissionsHref: string,
  aboutHref: string,
  clubsHref: string,
): HeroSlide[] {
  return [
    {
      id: "school-community",
      image: images[0],
      badge: "Admissions Open — Session 2027",
      chapter: "Chapter 01 · Our Campus",
      caption: "Netrokona Collectorate School at the Old Collectorate premises",
      titleWords: ["A", "Future", "Built", "on"],
      highlight: "Discipline",
      titleWords2: ["&", "Excellence."],
      subtitle:
        "Netrokona Collectorate School is the only secondary school run by the Netrokona District Administration, offering Classes 6 to 10 with 19 dedicated teachers and 600+ students.",
      ctaText: "Apply for Admission",
      ctaLink: admissionsHref,
      secondaryText: "Explore Our Campus",
      secondaryLink: aboutHref,
      imageAlt:
        "Netrokona Collectorate School campus and students",
      imagePosition: "center",
    },
    {
      id: "district-leadership",
      image: images[1],
      badge: "District Administration School · EIIN 138346",
      chapter: "Chapter 02 · Our Community",
      caption: "Teachers and school leaders together at a club inauguration",
      titleWords: ["Knowledge.", "Discipline."],
      highlight: "Service.",
      titleWords2: ["Our", "Promise."],
      subtitle:
        "Accountable district leadership, dedicated teachers and a caring school community help every learner grow in character, confidence and achievement.",
      ctaText: "Discover Our Story",
      ctaLink: aboutHref,
      secondaryText: "Apply for Admission",
      secondaryLink: admissionsHref,
      imageAlt:
        "Teachers and school leaders gathered for a club inauguration at Netrokona Collectorate School",
      imagePosition: "center 42%",
    },
    {
      id: "classroom-life",
      image: images[2],
      badge: "Classes 6–10 · Learning with Purpose",
      chapter: "Chapter 03 · Classroom Life",
      caption: "Students learning together in a bright, disciplined classroom",
      titleWords: ["Beyond", "the"],
      highlight: "Classroom.",
      titleWords2: ["Into", "the", "World."],
      subtitle:
        "From focused classroom learning to student competitions, cultural observances and the NCS Language Club, our students grow into confident and community-minded leaders.",
      ctaText: "Discover Activities",
      ctaLink: clubsHref,
      secondaryText: "Explore Our Campus",
      secondaryLink: aboutHref,
      imageAlt:
        "Students learning in a classroom at Netrokona Collectorate School",
      imagePosition: "center",
    },
  ];
}

const HERO_STATS: HeroStat[] = [
  {
    icon: Users,
    value: "600+",
    label: "Students",
    accent: "text-blue-300",
    background: "bg-blue-500/16",
  },
  {
    icon: GraduationCap,
    value: "19",
    label: "Teachers",
    accent: "text-emerald-300",
    background: "bg-emerald-500/16",
  },
  {
    icon: Building2,
    value: "14",
    label: "Classrooms",
    accent: "text-[#EED47F]",
    background: "bg-[#C9A227]/18",
  },
  {
    icon: CalendarDays,
    value: "2016",
    label: "Established",
    accent: "text-violet-300",
    background: "bg-violet-500/16",
  },
];

const PARTICLES = Array.from({ length: 18 }, (_, index) => ({
  id: index,
  x: (index * 37 + 11) % 100,
  size: 1.4 + ((index * 7) % 4) * 0.55,
  duration: 18 + ((index * 5) % 14),
  delay: (index * 1.37) % 14,
  opacity: 0.16 + ((index * 3) % 5) * 0.055,
}));

/* ============================================================================
 * DECORATIVE EFFECTS
 * ========================================================================== */

function FloatingParticles({ reduceMotion }: { reduceMotion: boolean }) {
  if (reduceMotion) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-[3] overflow-hidden"
      aria-hidden="true"
    >
      {PARTICLES.map((particle) => (
        <motion.span
          key={particle.id}
          initial={{ y: "108vh", opacity: 0 }}
          animate={{
            y: "-12vh",
            opacity: [0, particle.opacity, particle.opacity, 0],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute top-0 rounded-full bg-white shadow-[0_0_14px_rgba(255,255,255,0.75)]"
          style={{
            left: `${particle.x}%`,
            width: particle.size,
            height: particle.size,
          }}
        />
      ))}
    </div>
  );
}

function AuroraBackground({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
      aria-hidden="true"
    >
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                x: [0, 64, 0, -64, 0],
                y: [0, -56, -96, -56, 0],
                scale: [1, 1.16, 1.1, 0.96, 1],
              }
        }
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        className="absolute left-1/4 top-0 h-[34rem] w-[34rem] rounded-full opacity-30 blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, #0E7C66, transparent 70%)",
        }}
      />
      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                x: [0, -96, 0, 96, 0],
                y: [0, 42, 96, 42, 0],
                scale: [1, 0.92, 1.16, 1, 1],
              }
        }
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 3,
        }}
        className="absolute right-0 top-1/3 h-[30rem] w-[30rem] rounded-full opacity-25 blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, #C9A227, transparent 70%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.14] mix-blend-screen"
        style={{
          background:
            "conic-gradient(from 210deg at 50% 50%, #073B33, transparent 40%, #C9A227 70%, transparent 100%)",
        }}
      />
    </div>
  );
}

function CrestWatermark({ reduceMotion }: { reduceMotion: boolean }) {
  const rays = [0, 45, 90, 135, 180, 225, 270, 315];

  return (
    <motion.div
      aria-hidden="true"
      initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 0.055, scale: 1 }}
      transition={{ delay: reduceMotion ? 0 : 1.15, duration: 1.5, ease: EASE }}
      className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center"
    >
      <svg
        viewBox="0 0 200 200"
        className="h-auto w-[82vw] max-w-[46rem]"
        fill="none"
      >
        <motion.path
          d="M100 20 L170 45 L170 110 Q170 160 100 185 Q30 160 30 110 L30 45 Z"
          stroke="white"
          strokeWidth="1.5"
          initial={reduceMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: reduceMotion ? 0 : 1.35, duration: 2.3, ease: EASE }}
        />
        <motion.path
          d="M70 110 L100 100 L130 110 M70 110 L70 130 L100 140 L100 100 M130 110 L130 130 L100 140"
          stroke="white"
          strokeWidth="1.5"
          initial={reduceMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: reduceMotion ? 0 : 1.75, duration: 1.9, ease: EASE }}
        />
        <motion.circle
          cx="100"
          cy="75"
          r="14"
          stroke="white"
          strokeWidth="1.5"
          initial={reduceMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: reduceMotion ? 0 : 2.1, duration: 1.3, ease: EASE }}
        />
        {rays.map((degrees, index) => {
          const radians = (degrees * Math.PI) / 180;
          return (
            <motion.line
              key={degrees}
              x1={100 + Math.cos(radians) * 20}
              y1={75 + Math.sin(radians) * 20}
              x2={100 + Math.cos(radians) * 26}
              y2={75 + Math.sin(radians) * 26}
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              initial={reduceMotion ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{
                delay: reduceMotion ? 0 : 2.35 + index * 0.055,
                duration: 0.45,
                ease: EASE,
              }}
            />
          );
        })}
      </svg>
    </motion.div>
  );
}

/**
 * Word-level headline reveal. Words stay whole in the DOM (separated by real
 * spaces) so search engines and screen readers read the headline as normal
 * text instead of spaced-out single letters.
 */
function WordReveal({
  text,
  delay = 0,
  gradient = false,
  reduceMotion,
}: {
  text: string;
  delay?: number;
  gradient?: boolean;
  reduceMotion: boolean;
}) {
  const gradientClass = gradient
    ? "gradient-text bg-gradient-to-r from-emerald-300 via-[#EED47F] to-[#C9A227] bg-clip-text text-transparent"
    : "";

  if (reduceMotion) {
    return <span className={gradientClass || undefined}>{text}</span>;
  }

  return (
    <>
      {text.split(" ").map((word, index, words) => (
        <Fragment key={`${word}-${index}`}>
          <motion.span
            initial={{ opacity: 0, y: 26, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              delay: delay + index * 0.09,
              duration: 0.55,
              ease: EASE,
            }}
            className={`inline-block ${gradientClass}`}
          >
            {word}
          </motion.span>
          {index < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

function TrustStrip({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: reduceMotion ? 0 : 1.28, duration: 0.7, ease: EASE }}
      className="mx-auto mt-9 w-full max-w-3xl"
    >
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {HERO_STATS.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: reduceMotion ? 0 : 1.38 + index * 0.075,
                duration: 0.5,
                ease: EASE,
              }}
              whileHover={reduceMotion ? undefined : { y: -4 }}
              className="group flex items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.055] px-3.5 py-3 text-left shadow-xl shadow-black/15 ring-1 ring-inset ring-white/[0.06] backdrop-blur-2xl transition duration-300 hover:border-white/24 hover:bg-white/[0.09]"
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset ring-white/14 transition duration-300 group-hover:-rotate-3 group-hover:scale-110 ${stat.background} ${stat.accent}`}
              >
                <Icon className="h-5 w-5" strokeWidth={2.4} />
              </span>
              <span className="min-w-0">
                <span className="block text-base font-black leading-none tracking-tight text-white tabular-nums sm:text-lg">
                  {stat.value}
                </span>
                <span className="mt-1 block truncate text-[9px] font-black uppercase tracking-[0.15em] text-white/52">
                  {stat.label}
                </span>
              </span>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

/* ============================================================================
 * MAIN HERO
 * ========================================================================== */

export function Hero({
  slides: suppliedSlides,
  bannerImage = HERO_BANNER_IMAGE,
  secondaryImage = HERO_SECONDARY_IMAGE,
  tertiaryImage = HERO_TERTIARY_IMAGE,
  images,
  className = "",
  autoplayMs = 9000,
  admissionsHref = "/admission",
  aboutHref = "/about",
  clubsHref = "/clubs",
  facebookHref = SCHOOL.facebook,
  showStats = true,
  showThumbnails = true,
}: HeroProps) {
  const reduceMotion = Boolean(useReducedMotion());
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);

  const heroImages = useMemo(() => {
    const suppliedImages = images?.filter(Boolean);
    return suppliedImages && suppliedImages.length > 0
      ? suppliedImages
      : [bannerImage, secondaryImage, tertiaryImage];
  }, [bannerImage, images, secondaryImage, tertiaryImage]);

  const slides = useMemo(() => {
    const source =
      suppliedSlides && suppliedSlides.length > 0
        ? suppliedSlides
        : createDefaultSlides(
            heroImages,
            admissionsHref,
            aboutHref,
            clubsHref,
          );

    return source.map((slide, index) => ({
      ...slide,
      image: heroImages[index % heroImages.length],
      imageAlt:
        slide.imageAlt ||
        "Students and teachers at Netrokona Collectorate School",
    }));
  }, [
    aboutHref,
    admissionsHref,
    clubsHref,
    heroImages,
    suppliedSlides,
  ]);

  const safeCurrentSlide = Math.min(
    currentSlide,
    Math.max(slides.length - 1, 0),
  );
  const slide = slides[safeCurrentSlide];

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 80, damping: 22 });
  const springY = useSpring(mouseY, { stiffness: 80, damping: 22 });
  const spotlight = useTransform(
    [springX, springY],
    ([x, y]) =>
      `radial-gradient(900px circle at ${x}px ${y}px, rgba(255,255,255,0.075), transparent 55%)`,
  );

  const goToSlide = useCallback(
    (index: number) => {
      if (slides.length === 0) return;
      const nextIndex = (index + slides.length) % slides.length;
      setDirection(nextIndex >= safeCurrentSlide ? 1 : -1);
      setCurrentSlide(nextIndex);
    },
    [safeCurrentSlide, slides.length],
  );

  const goNext = useCallback(() => {
    if (slides.length === 0) return;
    setDirection(1);
    setCurrentSlide((index) => (index + 1) % slides.length);
  }, [slides.length]);

  const goPrevious = useCallback(() => {
    if (slides.length === 0) return;
    setDirection(-1);
    setCurrentSlide(
      (index) => (index - 1 + slides.length) % slides.length,
    );
  }, [slides.length]);

  useEffect(() => {
    if (
      reduceMotion ||
      !isPlaying ||
      isHovered ||
      isFocused ||
      slides.length <= 1 ||
      autoplayMs <= 0
    ) {
      return;
    }

    const timer = window.setInterval(goNext, autoplayMs);
    return () => window.clearInterval(timer);
  }, [
    autoplayMs,
    goNext,
    isFocused,
    isHovered,
    isPlaying,
    reduceMotion,
    safeCurrentSlide,
    slides.length,
  ]);

  useEffect(() => {
    setCurrentSlide(0);
  }, [slides.length]);

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (reduceMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrevious();
    }
    if (event.key === " " && event.target === event.currentTarget) {
      event.preventDefault();
      setIsPlaying((value) => !value);
    }
  };

  const handleTouchStart = (event: TouchEvent<HTMLElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const distance = endX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(distance) < 52) return;
    if (distance < 0) goNext();
    else goPrevious();
  };

  if (!slide) return null;

  return (
    <section
      ref={containerRef}
      tabIndex={0}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#020617] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C9A227] ${className}`}
      aria-label={`Hero banner — ${SCHOOL.name}`}
      aria-roledescription="carousel"
    >
      {/* Background banner imagery */}
      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={`${slide.id}-${slide.image}`}
          custom={direction}
          initial={
            reduceMotion
              ? false
              : { opacity: 0, scale: 1.075, x: direction * 34 }
          }
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={
            reduceMotion
              ? undefined
              : { opacity: 0, scale: 1.025, x: direction * -24 }
          }
          transition={{ duration: reduceMotion ? 0 : 1.35, ease: EASE }}
          className="absolute inset-0 z-0"
        >
          <motion.div
            animate={
              reduceMotion
                ? undefined
                : { scale: [1, 1.055], x: [0, direction * -10] }
            }
            transition={{
              duration: Math.max(autoplayMs / 1000, 7),
              ease: "linear",
            }}
            className="absolute inset-0"
          >
            <Image
              src={slide.image}
              alt={slide.imageAlt || `${SCHOOL.name} — ${slide.badge}`}
              fill
              priority={safeCurrentSlide === 0}
              sizes="100vw"
              quality={92}
              unoptimized
              className="object-cover saturate-[1.08] contrast-[1.04]"
              style={{ objectPosition: slide.imagePosition || "center" }}
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Cinematic overlays */}
      <div className="absolute inset-0 z-[1] bg-[#020617]/46" aria-hidden="true" />
      <div
        className="absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,transparent_18%,rgba(2,6,23,0.82)_100%)]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 top-0 z-[1] h-36 bg-gradient-to-b from-[#020617] to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 z-[1] h-56 bg-gradient-to-t from-[#020617] via-[#020617]/72 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-y-0 left-0 z-[1] w-1/3 bg-gradient-to-r from-[#020617]/55 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-y-0 right-0 z-[1] w-1/3 bg-gradient-to-l from-[#020617]/55 to-transparent"
        aria-hidden="true"
      />

      <AuroraBackground reduceMotion={reduceMotion} />
      <FloatingParticles reduceMotion={reduceMotion} />
      <CrestWatermark reduceMotion={reduceMotion} />

      <div
        className="pointer-events-none absolute inset-0 z-[3] bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:60px_60px] opacity-20"
        aria-hidden="true"
      />

      {!reduceMotion ? (
        <motion.div
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 z-[3]"
          aria-hidden="true"
        />
      ) : null}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3] opacity-[0.14] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")",
        }}
      />

      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#C9A227]/65 to-transparent"
        aria-hidden="true"
      />

      {/* Premium photographic frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 z-[4] rounded-[1.75rem] border border-white/12 shadow-[inset_0_0_0_1px_rgba(201,162,39,0.12),inset_0_0_90px_rgba(2,6,23,0.28)] sm:inset-5 lg:inset-7"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-3 z-[5] h-16 w-16 rounded-tl-[1.75rem] border-l-2 border-t-2 border-[#C9A227]/70 sm:left-5 sm:top-5 lg:left-7 lg:top-7"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 z-[5] h-16 w-16 rounded-br-[1.75rem] border-b-2 border-r-2 border-[#C9A227]/70 sm:bottom-5 sm:right-5 lg:bottom-7 lg:right-7"
      />
      {!reduceMotion ? (
        <motion.div
          key={`light-sweep-${slide.id}`}
          aria-hidden="true"
          initial={{ x: "-130%", opacity: 0 }}
          animate={{ x: "130%", opacity: [0, 0.16, 0] }}
          transition={{ duration: 2.8, delay: 0.45, ease: EASE }}
          className="pointer-events-none absolute inset-y-0 left-0 z-[4] w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent blur-xl"
        />
      ) : null}

      {/* Animated photo chapter caption */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`caption-${slide.id}`}
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: reduceMotion ? 0 : 0.55, ease: EASE }}
          className="absolute bottom-28 left-1/2 z-20 hidden w-[min(34rem,calc(100%-8rem))] -translate-x-1/2 items-center gap-3 rounded-2xl border border-white/14 bg-[#020617]/42 px-4 py-3 text-left shadow-2xl shadow-black/30 ring-1 ring-inset ring-white/10 backdrop-blur-2xl md:flex"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#C9A227]/35 bg-[#C9A227]/14 text-[#EED47F]">
            <Sparkles className="h-5 w-5" strokeWidth={2.4} />
          </span>
          <span className="min-w-0">
            <span className="block text-[9px] font-black uppercase tracking-[0.2em] text-[#EED47F]">
              {slide.chapter || "Netrokona Collectorate School"}
            </span>
            <span className="mt-1 block truncate text-sm font-bold text-white/88">
              {slide.caption || slide.badge}
            </span>
          </span>
        </motion.div>
      </AnimatePresence>

      {/* Top-left school identity */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduceMotion ? 0 : 0.9, duration: 0.65, ease: EASE }}
        className="absolute left-5 top-24 z-20 hidden items-center gap-3 rounded-2xl border border-white/14 bg-white/[0.055] px-4 py-3 text-white shadow-2xl shadow-black/25 ring-1 ring-inset ring-white/10 backdrop-blur-2xl md:flex lg:left-8"
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#C9A227]/35 bg-[#C9A227]/14 text-[#EED47F]">
          <Landmark className="h-6 w-6" />
        </span>
        <span>
          <span className="block text-sm font-black tracking-tight">
            {SCHOOL.name}
          </span>
          <span className="mt-0.5 block text-[10px] font-black uppercase tracking-[0.16em] text-white/58">
            EIIN {SCHOOL.eiin} · Est. {SCHOOL.established}
          </span>
        </span>
      </motion.div>

      {/* Facebook quick link */}
      <motion.a
        href={facebookHref}
        target="_blank"
        rel="noopener noreferrer"
        initial={reduceMotion ? false : { opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduceMotion ? 0 : 1.05, duration: 0.6, ease: EASE }}
        whileHover={reduceMotion ? undefined : { y: -2 }}
        className="group absolute right-5 top-24 z-20 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2.5 shadow-2xl shadow-black/25 ring-1 ring-inset ring-white/10 backdrop-blur-2xl transition duration-300 hover:border-white/28 hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] lg:right-8"
        aria-label={`Follow ${SCHOOL.name} on Facebook`}
      >
        <Facebook
          className="h-4 w-4 text-white/85 transition duration-300 group-hover:scale-110"
          strokeWidth={2.5}
        />
        <span className="hidden text-[10px] font-black uppercase tracking-[0.16em] text-white/85 sm:inline">
          Follow
        </span>
      </motion.a>

      {/* Main content */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-28 pt-28 sm:px-6 sm:pb-36 sm:pt-36 lg:px-8 lg:pb-40 lg:pt-40">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={`content-${slide.id}`}
            custom={direction}
            initial={
              reduceMotion ? false : { opacity: 0, x: direction * 42 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              reduceMotion ? undefined : { opacity: 0, x: direction * -34 }
            }
            transition={{ duration: reduceMotion ? 0 : 0.48, ease: EASE }}
            className="flex w-full max-w-5xl flex-col items-center text-center"
            aria-live="polite"
          >
            {/* Slide badge */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: EASE }}
              className="group relative mb-7 inline-flex max-w-full items-center gap-2.5 overflow-hidden rounded-full border border-white/16 bg-white/[0.065] px-4 py-2.5 text-[11px] font-black uppercase tracking-[0.15em] text-white shadow-2xl shadow-black/30 ring-1 ring-inset ring-white/10 backdrop-blur-2xl transition duration-300 hover:border-white/28 hover:bg-white/[0.1] sm:text-xs"
            >
              <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/60" />
              </span>
              <Sparkles className="relative h-4 w-4 shrink-0 text-[#EED47F]" strokeWidth={2.5} />
              <span className="relative truncate normal-case tracking-normal">
                {slide.badge}
              </span>
              <ArrowRight
                className="relative h-4 w-4 shrink-0 text-white/60 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={2.5}
              />
            </motion.div>

            {/* Headline */}
            <h1
              aria-label={`${SCHOOL.name} — ${slide.titleWords.join(" ")} ${slide.highlight} ${slide.titleWords2.join(" ")}`}
              className="font-display flex w-full flex-col items-center gap-1 text-4xl font-black leading-[1.04] tracking-[-0.045em] text-white drop-shadow-[0_10px_36px_rgba(0,0,0,0.92)] sm:text-5xl md:gap-2 md:text-6xl lg:text-[5.6rem]">
              <span className="block text-white/96">
                <WordReveal
                  text={slide.titleWords.join(" ")}
                  delay={0.3}
                  reduceMotion={reduceMotion}
                />
              </span>
              <span className="block">
                <WordReveal
                  text={slide.highlight}
                  delay={0.58}
                  gradient
                  reduceMotion={reduceMotion}
                />
              </span>
              <span className="block text-white/96">
                <WordReveal
                  text={slide.titleWords2.join(" ")}
                  delay={0.86}
                  reduceMotion={reduceMotion}
                />
              </span>
            </h1>

            {/* School motto */}
            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.02, ease: EASE }}
              className="mt-6 flex items-center justify-center gap-3 text-[11px] font-black uppercase tracking-[0.28em] text-[#EED47F]"
            >
              <span className="h-px w-9 bg-gradient-to-r from-transparent to-[#C9A227]" />
              {SCHOOL.motto}
              <span className="h-px w-9 bg-gradient-to-l from-transparent to-[#C9A227]" />
            </motion.p>

            {/* Subtitle */}
            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.1, ease: EASE }}
              className="mx-auto mt-6 max-w-2xl text-balance text-sm font-medium leading-relaxed text-white/86 drop-shadow-[0_3px_10px_rgba(0,0,0,0.92)] sm:text-base lg:text-lg"
            >
              {slide.subtitle}
            </motion.p>

            {/* Calls to action */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.24, ease: EASE }}
              className="mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row"
            >
              <motion.div
                whileHover={reduceMotion ? undefined : { scale: 1.03, y: -3 }}
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
                className="w-full sm:w-auto"
              >
                <Link
                  href={slide.ctaLink}
                  className="group relative flex h-[3.4rem] w-full items-center justify-center overflow-hidden rounded-2xl bg-white px-8 text-base font-black text-[#07111F] shadow-[0_0_36px_-8px_rgba(255,255,255,0.48)] ring-1 ring-inset ring-white/70 transition duration-300 hover:bg-[#FFF8DF] hover:shadow-[0_0_52px_-8px_rgba(255,255,255,0.72)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] focus-visible:ring-offset-2 focus-visible:ring-offset-[#020617] sm:w-auto"
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#C9A227]/18 to-transparent transition duration-1000 group-hover:translate-x-full" />
                  <span className="relative flex items-center">
                    {slide.ctaText}
                    <ArrowRight
                      className="ml-2 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1"
                      strokeWidth={2.6}
                    />
                  </span>
                </Link>
              </motion.div>

              <motion.div
                whileHover={reduceMotion ? undefined : { scale: 1.03, y: -3 }}
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
                className="w-full sm:w-auto"
              >
                <Link
                  href={slide.secondaryLink || aboutHref}
                  className="group relative flex h-[3.4rem] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/26 bg-white/[0.045] px-8 text-base font-black text-white shadow-2xl shadow-black/20 ring-1 ring-inset ring-white/10 backdrop-blur-2xl transition duration-300 hover:border-white/42 hover:bg-white/[0.09] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] focus-visible:ring-offset-2 focus-visible:ring-offset-[#020617] sm:w-auto"
                >
                  <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/28 to-transparent" />
                  <PlayCircle
                    className="mr-2 h-5 w-5 transition-transform duration-300 group-hover:scale-110"
                    strokeWidth={2.5}
                  />
                  <span className="relative">
                    {slide.secondaryText || "Explore Our Campus"}
                  </span>
                </Link>
              </motion.div>
            </motion.div>

            {/* Verified school identity */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduceMotion ? 0 : 1.38, duration: 0.6, ease: EASE }}
              className="mt-6 inline-flex max-w-full flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-full border border-white/14 bg-white/[0.055] px-4 py-2.5 text-[11px] font-black uppercase tracking-[0.13em] text-white/72 shadow-xl shadow-black/20 ring-1 ring-inset ring-white/10 backdrop-blur-2xl"
            >
              <span className="inline-flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                District Administration School
              </span>
              <span className="hidden h-4 w-px bg-white/18 sm:block" />
              <span className="inline-flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-emerald-300" />
                EIIN {SCHOOL.eiin}
              </span>
              <span className="hidden h-4 w-px bg-white/18 md:block" />
              <span className="hidden items-center gap-2 md:inline-flex">
                <MapPin className="h-4 w-4 text-[#EED47F]" />
                Netrokona Sadar
              </span>
            </motion.div>

            {showStats ? <TrustStrip reduceMotion={reduceMotion} /> : null}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom-left slide counter and controls */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: reduceMotion ? 0 : 1.55, duration: 0.6, ease: EASE }}
        className="absolute bottom-8 left-5 z-20 flex items-center gap-2.5 lg:left-8"
      >
        <div className="inline-flex items-baseline gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2.5 shadow-2xl shadow-black/25 ring-1 ring-inset ring-white/10 backdrop-blur-2xl">
          <span className="text-base font-black leading-none text-white tabular-nums">
            {String(safeCurrentSlide + 1).padStart(2, "0")}
          </span>
          <span className="text-xs font-bold leading-none text-white/38">/</span>
          <span className="text-xs font-bold leading-none text-white/62 tabular-nums">
            {String(slides.length).padStart(2, "0")}
          </span>
        </div>

        <button
          type="button"
          onClick={goPrevious}
          disabled={slides.length <= 1}
          aria-label="Previous hero slide"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white shadow-2xl shadow-black/25 ring-1 ring-inset ring-white/10 backdrop-blur-2xl transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#EED47F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={2.6} />
        </button>

        {!reduceMotion && slides.length > 1 ? (
          <button
            type="button"
            onClick={() => setIsPlaying((value) => !value)}
            aria-label={
              isPlaying ? "Pause hero autoplay" : "Play hero autoplay"
            }
            aria-pressed={!isPlaying}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white shadow-2xl shadow-black/25 ring-1 ring-inset ring-white/10 backdrop-blur-2xl transition duration-300 hover:-translate-y-0.5 hover:border-emerald-300/55 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" fill="currentColor" />
            ) : (
              <Play className="h-5 w-5" fill="currentColor" />
            )}
          </button>
        ) : null}

        <button
          type="button"
          onClick={goNext}
          disabled={slides.length <= 1}
          aria-label="Next hero slide"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white shadow-2xl shadow-black/25 ring-1 ring-inset ring-white/10 backdrop-blur-2xl transition duration-300 hover:-translate-y-0.5 hover:border-[#C9A227]/55 hover:text-[#EED47F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-5 w-5" strokeWidth={2.6} />
        </button>
      </motion.div>

      {/* Bottom-center progress navigation */}
      <div
        className="absolute bottom-10 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2.5 sm:flex"
        aria-label="Choose hero slide"
      >
        {slides.map((item, index) => {
          const active = index === safeCurrentSlide;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goToSlide(index)}
              aria-label={`Go to hero slide ${index + 1}: ${item.badge}`}
              aria-current={active}
              className={`relative h-1.5 overflow-hidden rounded-full ring-1 ring-inset ring-white/12 transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] ${
                active
                  ? "w-14 bg-white/25"
                  : "w-2 bg-white/22 hover:w-5 hover:bg-white/48"
              }`}
            >
              {active ? (
                reduceMotion || !isPlaying || isHovered || isFocused ? (
                  <span className="absolute inset-0 bg-gradient-to-r from-[#0E7C66] to-[#C9A227]" />
                ) : (
                  <motion.span
                    key={`progress-${safeCurrentSlide}`}
                    initial={{ x: "-100%" }}
                    animate={{ x: "0%" }}
                    transition={{
                      duration: autoplayMs / 1000,
                      ease: "linear",
                    }}
                    className="absolute inset-0 bg-gradient-to-r from-[#0E7C66] via-emerald-400 to-[#C9A227] shadow-sm shadow-emerald-400/50"
                  />
                )
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Bottom-right thumbnails / scroll cue */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: reduceMotion ? 0 : 1.62, duration: 0.6, ease: EASE }}
        className="absolute bottom-8 right-5 z-20 hidden items-end gap-4 lg:right-8 xl:flex"
      >
        {showThumbnails && slides.length > 1 ? (
          <div
            className="flex items-center gap-2 rounded-[1.35rem] border border-white/12 bg-[#020617]/38 p-2 shadow-2xl shadow-black/30 ring-1 ring-inset ring-white/10 backdrop-blur-2xl"
            aria-label="Hero slide thumbnails"
          >
            {slides.map((item, index) => {
              const active = index === safeCurrentSlide;
              return (
                <button
                  key={`thumbnail-${item.id}`}
                  type="button"
                  onClick={() => goToSlide(index)}
                  aria-label={`Show hero slide ${index + 1}`}
                  aria-current={active}
                  className={`group relative h-14 overflow-hidden rounded-xl border transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] ${
                    active
                      ? "w-24 border-[#C9A227]/75 shadow-xl shadow-[#C9A227]/18"
                      : "w-16 border-white/14 opacity-62 hover:w-20 hover:border-white/32 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={item.image}
                    alt={
                      item.imageAlt ||
                      `${SCHOOL.name} — ${item.badge}`
                    }
                    fill
                    sizes="96px"
                    unoptimized
                    className="object-cover transition duration-700 group-hover:scale-110"
                    style={{
                      objectPosition: item.imagePosition || "center",
                    }}
                  />
                  <span
                    className={`absolute inset-0 transition duration-500 ${
                      active
                        ? "bg-gradient-to-t from-[#020617]/45 to-transparent"
                        : "bg-[#020617]/42 group-hover:bg-[#020617]/18"
                    }`}
                  />
                  <span className="absolute bottom-1.5 left-2 text-[9px] font-black tracking-[0.14em] text-white/85">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {active ? (
                    <span className="absolute bottom-1.5 right-2 grid h-5 w-5 place-items-center rounded-full bg-[#C9A227] text-[#07111F] shadow-lg">
                      <BadgeCheck className="h-3.5 w-3.5" strokeWidth={2.8} />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="flex flex-col items-center gap-2 pb-1">
          <span
            className="text-[9px] font-black uppercase tracking-[0.22em] text-white/42"
            style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
          >
            Scroll
          </span>
          <span className="flex h-9 w-5 justify-center rounded-full border border-white/28 bg-white/[0.04] pt-1.5 ring-1 ring-inset ring-white/10 backdrop-blur-sm">
            <motion.span
              animate={reduceMotion ? undefined : { y: [0, 7, 0] }}
              transition={{
                duration: 1.55,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="h-1.5 w-0.5 rounded-full bg-white/72"
            />
          </span>
        </div>
      </motion.div>

      {/* Bottom trust hairline */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-px bg-gradient-to-r from-transparent via-[#0E7C66]/75 to-transparent"
        aria-hidden="true"
      />

      {/* Screen-reader slide summary */}
      <p className="sr-only" aria-live="polite">
        Slide {safeCurrentSlide + 1} of {slides.length}: {slide.badge}.{" "}
        {slide.titleWords.join(" ")} {slide.highlight}{" "}
        {slide.titleWords2.join(" ")}
      </p>
    </section>
  );
}

export default Hero;
