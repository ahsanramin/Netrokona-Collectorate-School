"use client";

/* Aurum Prime X page layer — premium navy, emerald, gold and cream design. */

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  useSpring,
} from "framer-motion";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Building2,
  ShieldCheck,
  GraduationCap,
  MapPin,
  Target,
  Eye,
  Heart,
  Sparkles,
  Quote,
  ArrowRight,
  BookOpen,
  Users,
  Phone,
  Mail,
  Facebook,
  Landmark,
  Calendar,
  Trophy,
  Palette,
  Accessibility,
  TreePine,
  Library,
  Globe,
  Clock,
  TrendingUp,
  Award,
  UserCheck,
  Microscope,
  Mountain,
  Milestone,
  Flag,
  Layers,
  CheckCircle2,
  Compass,
  Flame,
  Star,
  Languages,
  PartyPopper,
  ChevronRight,
  Trees,
  Sun,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/*                                    CONFIG                                  */
/* -------------------------------------------------------------------------- */

const EASE = [0.22, 1, 0.36, 1] as const;

const SCHOOL = {
  name: "Netrokona Collectorate School",
  shortName: "NCS",
  eiin: "138346",
  established: 2016,
  phone: "+880 1793-716822",
  email: "netrakonacollectorate2016@gmail.com",
  facebook:
    "https://www.facebook.com/p/Netrakona-Collectorate-School-100063856718814/",
  address: "Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward 07)",
  division: "Mymensingh Division, Bangladesh",
};

/* -------------------------------------------------------------------------- */
/*                             ANIMATED COUNTER                               */
/* -------------------------------------------------------------------------- */

function Counter({
  to,
  suffix = "",
  duration = 2000,
}: {
  to: number;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.floor(eased * to));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {count}
      {suffix}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  PAGE                                      */
/* -------------------------------------------------------------------------- */

export default function AboutPage() {
  /* ---------- parallax hero ---------- */
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useSpring(useTransform(scrollYProgress, [0, 1], [0, 140]), {
    stiffness: 80,
    damping: 20,
  });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  /* ---------- fact tiles ---------- */
  const facts = [
    {
      icon: Calendar,
      label: "Established",
      value: "2016",
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      ring: "ring-blue-500/20",
      glow: "from-blue-500/25",
    },
    {
      icon: MapPin,
      label: "Location",
      value: "Netrokona Sadar",
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      ring: "ring-emerald-500/20",
      glow: "from-emerald-500/25",
    },
    {
      icon: Landmark,
      label: "Operated by",
      value: "District Admin.",
      color: "text-purple-500",
      bg: "bg-purple-500/10",
      ring: "ring-purple-500/20",
      glow: "from-purple-500/25",
    },
    {
      icon: ShieldCheck,
      label: "EIIN",
      value: "138346",
      color: "text-amber-500",
      bg: "bg-amber-500/10",
      ring: "ring-amber-500/20",
      glow: "from-amber-500/25",
    },
  ];

  /* ---------- big stats ---------- */
  const stats = [
    {
      icon: Users,
      value: 600,
      suffix: "+",
      label: "Students",
      sub: "Across every classroom",
      tint: "text-blue-500",
    },
    {
      icon: UserCheck,
      value: 19,
      suffix: "",
      label: "Teachers",
      sub: "Dedicated educators",
      tint: "text-emerald-500",
    },
    {
      icon: Layers,
      value: 14,
      suffix: "",
      label: "Classrooms",
      sub: "Active learning spaces",
      tint: "text-purple-500",
    },
    {
      icon: Trees,
      value: 40,
      suffix: ".5",
      label: "Decimals Playground",
      sub: "Open-air recreation",
      tint: "text-amber-500",
    },
  ];

  /* ---------- timeline ---------- */
  const timeline = [
    {
      year: "2016",
      icon: Flag,
      title: "A Vision Takes Root",
      desc:
        "Netrokona Collectorate School is founded under the District Administration — the only secondary school of its kind in the region, built on the historic old Collectorate grounds.",
      tint: "text-blue-500",
      ring: "ring-blue-500/30",
      bg: "bg-blue-500/10",
    },
    {
      year: "Growth",
      icon: Mountain,
      title: "A Campus With Room to Breathe",
      desc:
        "The campus grows to 84.5 decimals of land with a sprawling 40.5-decimal playground and over 15,000 square feet of floor space — a rare privilege for any school.",
      tint: "text-emerald-500",
      ring: "ring-emerald-500/30",
      bg: "bg-emerald-500/10",
    },
    {
      year: "Today",
      icon: GraduationCap,
      title: "A Thriving Learning Community",
      desc:
        "Over 600 students now study here, guided by 19 passionate teachers across 14 classrooms — fostering curiosity, discipline, and belonging every single day.",
      tint: "text-amber-500",
      ring: "ring-amber-500/30",
      bg: "bg-amber-500/10",
    },
    {
      year: "Tomorrow",
      icon: TrendingUp,
      title: "A Legacy in Motion",
      desc:
        "We continue to raise the bar for secondary education in Mymensingh Division — through clubs, cultural observances, competitions, and community leadership.",
      tint: "text-rose-500",
      ring: "ring-rose-500/30",
      bg: "bg-rose-500/10",
    },
  ];

  /* ---------- facilities ---------- */
  const facilities = [
    {
      icon: Library,
      title: "14 Learning Spaces",
      desc:
        "Fourteen dedicated classrooms designed for focused study, group discussion, and interactive teaching.",
      tint: "text-blue-500",
      bg: "bg-blue-500/10",
      ring: "ring-blue-500/20",
    },
    {
      icon: Trees,
      title: "40.5-Decimal Playground",
      desc:
        "A generous open field where students play, train, and take part in sports and outdoor assemblies.",
      tint: "text-emerald-500",
      bg: "bg-emerald-500/10",
      ring: "ring-emerald-500/20",
    },
    {
      icon: Building2,
      title: "15,000 Sq. Ft. Floor Space",
      desc:
        "Purpose-built campus infrastructure spread across academic wings, activity areas, and administration.",
      tint: "text-purple-500",
      bg: "bg-purple-500/10",
      ring: "ring-purple-500/20",
    },
    {
      icon: Mountain,
      title: "84.5 Decimals of Land",
      desc:
        "An expansive, secure campus on the historic old Collectorate premises — room to learn, play, and grow.",
      tint: "text-amber-500",
      bg: "bg-amber-500/10",
      ring: "ring-amber-500/20",
    },
    {
      icon: Landmark,
      title: "Government-Backed Governance",
      desc:
        "Direct oversight by the District Administration of Netrokona ensures accountability and standards.",
      tint: "text-rose-500",
      bg: "bg-rose-500/10",
      ring: "ring-rose-500/20",
    },
    {
      icon: Accessibility,
      title: "Wheelchair-Accessible",
      desc:
        "Wheelchair-accessible entrances and parking — inclusion is designed into the fabric of our campus.",
      tint: "text-cyan-500",
      bg: "bg-cyan-500/10",
      ring: "ring-cyan-500/20",
    },
  ];

  /* ---------- student life ---------- */
  const studentLife = [
    {
      icon: Languages,
      title: "NCS Language Club",
      desc:
        "Our flagship club nurtures oratory, debate, creative writing, and a love for language.",
    },
    {
      icon: PartyPopper,
      title: "Cultural Observances",
      desc:
        "Celebrating festivals, national days, and traditions that shape character and belonging.",
    },
    {
      icon: Flag,
      title: "National Observances",
      desc:
        "Commemorating milestones with pride — from Independence Day to Victory Day.",
    },
    {
      icon: Trophy,
      title: "Student Competitions",
      desc:
        "Inter-class and inter-school contests that sharpen intellect, resilience, and teamwork.",
    },
    {
      icon: Palette,
      title: "Clubs & Activities",
      desc:
        "A growing ecosystem of clubs that give every student a stage to discover their voice.",
    },
    {
      icon: Sun,
      title: "Outdoor & Sports",
      desc:
        "A 40-decimal playground keeps bodies active and minds refreshed through physical play.",
    },
  ];

  return (
    <>
      <PageHeader
        title="Our Story & Legacy"
        subtitle="Raising the standard of secondary education in Netrokona since 2016."
        breadcrumbs={[{ label: "About Us" }]}
      />

      {/* ================================================================== */}
      {/* HERO / STORY                                                       */}
      {/* ================================================================== */}
      <section
        ref={heroRef}
        className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pt-20 lg:pt-32 pb-24 lg:pb-40 overflow-hidden"
      >
        {/* Ambient background layers */}
        <div className="absolute inset-0 -z-20 pointer-events-none">
          <div className="absolute top-0 -left-24 w-[600px] h-[600px] bg-brand-500/[0.06] rounded-full blur-3xl" />
          <div className="absolute bottom-0 -right-24 w-[700px] h-[700px] bg-blue-500/[0.05] rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-amber-500/[0.03] rounded-full blur-3xl" />
          {/* Dot-grid decorative layer */}
          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
              backgroundSize: "26px 26px",
            }}
          />
        </div>

        <motion.div
          style={{ y: heroY, scale: heroScale, opacity: heroOpacity }}
          className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center"
        >
          {/* ---------- LEFT: copy ---------- */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <Badge
              variant="brand"
              className="mb-6 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] rounded-full shadow-lg shadow-brand-500/20 backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 mr-2" />
              The Beginning
            </Badge>

            <h2 className="text-4xl lg:text-[58px] font-black font-display leading-[1.02] tracking-tight mb-8">
              A Legacy of <br />
              <span className="gradient-text">Excellence.</span>
            </h2>

            <div className="relative pl-6">
              <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-brand-500/70 via-brand-500/25 to-transparent" />
              <div className="space-y-6 text-[var(--fg-muted)] text-lg leading-relaxed font-medium">
                <p>
                  <strong className="text-[var(--fg)] font-bold">
                    Netrokona Collectorate School
                  </strong>{" "}
                  was established in{" "}
                  <strong className="text-[var(--fg)] font-bold">2016</strong>{" "}
                  with a singular vision: to give the children of Netrokona
                  access to a modern, well-rounded secondary education — right
                  at the heart of their own community.
                </p>
                <p>
                  Operated by the{" "}
                  <strong className="text-[var(--fg)] font-bold">
                    District Administration of Netrokona
                  </strong>
                  , we are the only secondary school of our kind in the
                  region — a symbol of public trust and educational ambition on
                  the historic old Collectorate grounds.
                </p>
                <p>
                  Today, more than{" "}
                  <strong className="text-[var(--fg)] font-bold">
                    600 students
                  </strong>{" "}
                  walk through our gates every day, guided by{" "}
                  <strong className="text-[var(--fg)] font-bold">
                    19 dedicated teachers
                  </strong>{" "}
                  across{" "}
                  <strong className="text-[var(--fg)] font-bold">
                    14 classrooms
                  </strong>{" "}
                  — a thriving community built on curiosity, discipline, and
                  belonging.
                </p>
              </div>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-4">
              <Link href="/admissions">
                <Button
                  size="lg"
                  className="gradient-brand shadow-glow rounded-xl group/btn"
                >
                  Join Our Community
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-xl group/btn2"
                >
                  Visit the Campus
                  <ChevronRight className="ml-1 h-4 w-4 transition-transform duration-300 group-hover/btn2:translate-x-1" />
                </Button>
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[var(--fg-muted)] font-medium">
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-500" />
                {SCHOOL.address}
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-500" />
                EIIN {SCHOOL.eiin}
              </span>
            </div>
          </motion.div>

          {/* ---------- RIGHT: fact bento ---------- */}
          <div className="grid grid-cols-2 gap-4 lg:gap-6 relative">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-500/10 via-transparent to-blue-500/10 blur-2xl -z-10 rounded-full" />

            {facts.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{
                  delay: i * 0.08,
                  duration: 0.6,
                  ease: EASE,
                }}
                whileHover={{ y: -6 }}
                className="relative group h-full"
              >
                <div
                  className={`absolute -inset-1 rounded-[2rem] bg-gradient-to-br ${f.glow} via-transparent to-transparent opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-500 -z-10`}
                />

                <Card className="relative p-6 lg:p-8 h-full rounded-[2rem] border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md hover:border-[var(--fg)]/10 hover:shadow-2xl hover:shadow-black/[0.04] transition-all duration-500 overflow-hidden">
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-bl from-[var(--fg)]/[0.05] to-transparent rounded-full blur-2xl pointer-events-none" />

                  <div
                    className={`relative w-14 h-14 rounded-2xl ${f.bg} ring-1 ${f.ring} grid place-items-center mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500`}
                  >
                    <f.icon
                      className={`h-6 w-6 ${f.color}`}
                      strokeWidth={2.5}
                    />
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.25em] font-bold text-[var(--fg-muted)] mb-2.5">
                    {f.label}
                  </p>
                  <p className="text-xl lg:text-2xl font-black text-[var(--fg)] tracking-tight leading-none">
                    {f.value}
                  </p>

                  <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/0 to-transparent group-hover:via-brand-500/50 transition-all duration-500" />
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ================================================================== */}
      {/* ANIMATED STATS                                                     */}
      {/* ================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pb-24 lg:pb-32">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative rounded-[2.5rem] overflow-hidden border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md"
        >
          <div className="absolute inset-0 -z-10">
            <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-brand-500/[0.08] rounded-full blur-3xl" />
            <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-blue-500/[0.08] rounded-full blur-3xl" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border)]">
            {stats.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  delay: i * 0.1,
                  duration: 0.6,
                  ease: EASE,
                }}
                className="group relative p-8 lg:p-10 hover:bg-[var(--fg)]/[0.02] transition-colors duration-500"
              >
                <div
                  className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-5 bg-[var(--bg-soft)] ring-1 ring-[var(--border)] group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500`}
                >
                  <s.icon
                    className={`h-5 w-5 ${s.tint}`}
                    strokeWidth={2.5}
                  />
                </div>

                <p className="text-4xl lg:text-5xl font-black tracking-tighter text-[var(--fg)] leading-none mb-3">
                  <Counter to={s.value} suffix={s.suffix} />
                </p>
                <p className="text-sm font-bold text-[var(--fg)] uppercase tracking-[0.15em] mb-1">
                  {s.label}
                </p>
                <p className="text-xs text-[var(--fg-muted)] font-medium">
                  {s.sub}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ================================================================== */}
      {/* QUOTE                                                              */}
      {/* ================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pb-24 lg:pb-32">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative max-w-4xl mx-auto text-center"
        >
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-500/[0.07] via-transparent to-transparent blur-2xl rounded-full" />

          <Quote className="absolute -top-10 left-1/2 -translate-x-1/2 h-24 w-24 text-[var(--primary)]/10 -z-10" />

          <h3 className="text-2xl lg:text-4xl font-bold leading-snug text-[var(--fg)] italic text-balance">
            "Education is not just about filling a bucket, but lighting a
            fire. We are committed to igniting the curiosity and potential
            within every single child."
          </h3>

          <div className="mt-10 flex items-center justify-center gap-4">
            <div className="w-16 h-px bg-gradient-to-r from-transparent via-brand-500/60 to-brand-500/80" />
            <p className="font-bold uppercase tracking-[0.25em] text-[11px] text-[var(--fg-muted)]">
              The {SCHOOL.shortName} Philosophy
            </p>
            <div className="w-16 h-px bg-gradient-to-l from-transparent via-brand-500/60 to-brand-500/80" />
          </div>
        </motion.div>
      </section>

      {/* ================================================================== */}
      {/* TIMELINE / JOURNEY                                                 */}
      {/* ================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pb-24 lg:pb-32">
        <div className="text-center mb-16">
          <Badge
            variant="brand"
            className="mb-4 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] rounded-full shadow-lg shadow-brand-500/20 backdrop-blur-md"
          >
            <Milestone className="h-3.5 w-3.5 mr-2" />
            Our Journey
          </Badge>
          <h2 className="text-4xl lg:text-[56px] font-black font-display tracking-tight">
            From a Vision to{" "}
            <span className="gradient-text">a Movement</span>
          </h2>
          <p className="mt-6 max-w-2xl mx-auto text-[var(--fg-muted)] text-lg font-medium">
            Nearly a decade of shaping young minds — one student, one
            classroom, one milestone at a time.
          </p>
        </div>

        <div className="relative max-w-4xl mx-auto">
          {/* vertical spine */}
          <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px md:-translate-x-1/2 bg-gradient-to-b from-brand-500/40 via-brand-500/20 to-transparent" />

          {timeline.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{
                duration: 0.7,
                delay: i * 0.08,
                ease: EASE,
              }}
              className={`relative mb-12 last:mb-0 pl-20 md:pl-0 md:grid md:grid-cols-2 md:gap-12 md:items-center ${
                i % 2 === 0 ? "" : "md:[&>*:first-child]:order-2"
              }`}
            >
              {/* node */}
              <div className="absolute left-6 md:left-1/2 top-3 md:-translate-x-1/2 -translate-x-1/2 z-10">
                <div
                  className={`relative w-12 h-12 rounded-2xl ${t.bg} ring-2 ${t.ring} grid place-items-center backdrop-blur-md`}
                >
                  <t.icon
                    className={`h-5 w-5 ${t.tint}`}
                    strokeWidth={2.5}
                  />
                  <span className="absolute inset-0 rounded-2xl animate-ping bg-current opacity-[0.06]" />
                </div>
              </div>

              {/* card */}
              <div className={i % 2 === 0 ? "md:text-right md:pr-4" : "md:pl-4"}>
                <Card className="p-6 lg:p-8 rounded-3xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md hover:border-brand-500/30 hover:shadow-xl transition-all duration-500">
                  <Badge
                    variant="outline"
                    className="mb-3 text-[10px] uppercase tracking-[0.2em]"
                  >
                    {t.year}
                  </Badge>
                  <h3 className="text-xl lg:text-2xl font-black mb-2 tracking-tight">
                    {t.title}
                  </h3>
                  <p className="text-sm text-[var(--fg-muted)] leading-relaxed font-medium">
                    {t.desc}
                  </p>
                </Card>
              </div>
              <div className="hidden md:block" />
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================================================================== */}
      {/* MISSION / VISION / VALUES                                          */}
      {/* ================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pb-24 lg:pb-32">
        <div className="text-center mb-16">
          <Badge
            variant="brand"
            className="mb-4 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] rounded-full shadow-lg shadow-brand-500/20 backdrop-blur-md"
          >
            What Drives Us
          </Badge>
          <h2 className="text-4xl lg:text-[56px] font-black font-display tracking-tight">
            Our Core <span className="gradient-text">Values</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 auto-rows-[minmax(220px,auto)]">
          {/* MISSION */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: EASE }}
            className="md:col-span-2 relative overflow-hidden rounded-[2.5rem] bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] p-8 lg:p-12 hover:border-blue-500/30 transition-colors duration-500 group"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/[0.06] rounded-full blur-3xl group-hover:bg-blue-500/[0.12] transition-colors duration-500" />
            <div className="absolute -bottom-10 -right-2 text-[160px] font-black leading-none text-blue-500/[0.045] select-none pointer-events-none tracking-tighter">
              01
            </div>

            <div className="relative w-16 h-16 rounded-2xl bg-blue-500/10 ring-1 ring-blue-500/20 grid place-items-center mb-8 text-blue-500 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500">
              <Target className="h-8 w-8" strokeWidth={2.5} />
            </div>
            <h3 className="relative text-3xl font-bold mb-4 tracking-tight">
              Our Mission
            </h3>
            <p className="relative text-[var(--fg-muted)] text-lg leading-relaxed max-w-xl">
              To deliver a transformative secondary education that empowers
              every student to become a lifelong learner, an independent
              thinker, and a responsible citizen — ready to contribute
              meaningfully to the community, the nation, and the world.
            </p>
          </motion.div>

          {/* VISION */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
            className="relative overflow-hidden rounded-[2.5rem] bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] p-8 lg:p-10 hover:border-amber-500/30 transition-colors duration-500 group"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/[0.06] rounded-full blur-3xl group-hover:bg-amber-500/[0.12] transition-colors duration-500" />
            <div className="absolute -bottom-8 -right-2 text-[120px] font-black leading-none text-amber-500/[0.045] select-none pointer-events-none tracking-tighter">
              02
            </div>

            <div className="relative w-16 h-16 rounded-2xl bg-amber-500/10 ring-1 ring-amber-500/20 grid place-items-center mb-8 text-amber-500 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500">
              <Eye className="h-8 w-8" strokeWidth={2.5} />
            </div>
            <h3 className="relative text-2xl font-bold mb-4 tracking-tight">
              Our Vision
            </h3>
            <p className="relative text-[var(--fg-muted)] leading-relaxed">
              To stand as the most respected secondary institution in the
              Mymensingh Division — celebrated for academic excellence,
              integrity, and the holistic development of every child.
            </p>
          </motion.div>

          {/* VALUES */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
            className="md:col-span-3 relative overflow-hidden rounded-[2.5rem] bg-[var(--card)]/60 backdrop-blur-md border border-[var(--border)] p-8 lg:p-12 hover:border-rose-500/30 transition-colors duration-500 group flex flex-col md:flex-row items-start md:items-center gap-8"
          >
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-rose-500/[0.06] rounded-full blur-3xl group-hover:bg-rose-500/[0.12] transition-colors duration-500" />

            <div className="relative w-20 h-20 rounded-2xl bg-rose-500/10 ring-1 ring-rose-500/20 grid place-items-center shrink-0 text-rose-500 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-500">
              <Heart className="h-10 w-10" strokeWidth={2.5} />
            </div>

            <div className="flex-1 relative">
              <h3 className="text-2xl font-bold mb-3 tracking-tight">
                Our Values
              </h3>
              <div className="flex flex-wrap gap-3 mt-5">
                {[
                  "Integrity",
                  "Respect",
                  "Compassion",
                  "Excellence",
                  "Community",
                  "Curiosity",
                  "Discipline",
                  "Belonging",
                ].map((val, i) => (
                  <motion.span
                    key={i}
                    whileHover={{ y: -3 }}
                    className="px-4 py-2 rounded-xl bg-[var(--bg-soft)] border border-[var(--border)] text-sm font-bold text-[var(--fg-muted)] hover:text-rose-500 hover:border-rose-500/40 hover:bg-rose-500/5 transition-all duration-300 cursor-default"
                  >
                    {val}
                  </motion.span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* CAMPUS & FACILITIES                                                */}
      {/* ================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pb-24 lg:pb-32">
        <div className="text-center mb-16">
          <Badge
            variant="brand"
            className="mb-4 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] rounded-full shadow-lg shadow-brand-500/20 backdrop-blur-md"
          >
            <Building2 className="h-3.5 w-3.5 mr-2" />
            The Campus
          </Badge>
          <h2 className="text-4xl lg:text-[56px] font-black font-display tracking-tight">
            Built for <span className="gradient-text">Growth</span>
          </h2>
          <p className="mt-6 max-w-2xl mx-auto text-[var(--fg-muted)] text-lg font-medium">
            A spacious, thoughtful campus on the historic old Collectorate
            premises — designed to give students the room and the resources to
            thrive.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {facilities.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                delay: i * 0.07,
                duration: 0.6,
                ease: EASE,
              }}
              whileHover={{ y: -6 }}
              className="group relative"
            >
              <Card className="relative h-full p-7 rounded-3xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md hover:border-[var(--fg)]/10 hover:shadow-2xl hover:shadow-black/[0.04] transition-all duration-500 overflow-hidden">
                <div className="absolute -top-16 -right-16 w-48 h-48 bg-gradient-to-bl from-[var(--fg)]/[0.03] to-transparent rounded-full blur-2xl pointer-events-none group-hover:from-brand-500/[0.08] transition-colors duration-500" />

                <div
                  className={`relative w-14 h-14 rounded-2xl ${f.bg} ring-1 ${f.ring} grid place-items-center mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500`}
                >
                  <f.icon
                    className={`h-6 w-6 ${f.tint}`}
                    strokeWidth={2.5}
                  />
                </div>

                <h3 className="text-lg font-black mb-2 tracking-tight">
                  {f.title}
                </h3>
                <p className="text-sm text-[var(--fg-muted)] leading-relaxed font-medium">
                  {f.desc}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================================================================== */}
      {/* STUDENT LIFE                                                       */}
      {/* ================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pb-24 lg:pb-32">
        <div className="absolute inset-0 -z-20 pointer-events-none">
          <div className="absolute top-1/3 -left-24 w-[500px] h-[500px] bg-emerald-500/[0.05] rounded-full blur-3xl" />
          <div className="absolute bottom-0 -right-24 w-[500px] h-[500px] bg-amber-500/[0.04] rounded-full blur-3xl" />
        </div>

        <div className="text-center mb-16">
          <Badge
            variant="brand"
            className="mb-4 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] rounded-full shadow-lg shadow-brand-500/20 backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 mr-2" />
            Student Life
          </Badge>
          <h2 className="text-4xl lg:text-[56px] font-black font-display tracking-tight">
            Beyond the <span className="gradient-text">Classroom</span>
          </h2>
          <p className="mt-6 max-w-2xl mx-auto text-[var(--fg-muted)] text-lg font-medium">
            Clubs, celebrations, and competitions that let every student find
            their voice, their people, and their spark.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {studentLife.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                delay: i * 0.07,
                duration: 0.6,
                ease: EASE,
              }}
              whileHover={{ y: -6 }}
              className="group relative"
            >
              <Card className="relative h-full p-7 rounded-3xl border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md hover:border-emerald-500/30 transition-all duration-500 overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-emerald-500/0 to-transparent rounded-full blur-xl group-hover:from-emerald-500/15 transition-colors duration-500" />

                <div className="relative w-12 h-12 rounded-2xl bg-[var(--bg-soft)] ring-1 ring-[var(--border)] grid place-items-center mb-5 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                  <s.icon
                    className="h-5 w-5 text-emerald-500"
                    strokeWidth={2.5}
                  />
                </div>

                <h3 className="text-base font-black mb-2 tracking-tight">
                  {s.title}
                </h3>
                <p className="text-sm text-[var(--fg-muted)] leading-relaxed font-medium">
                  {s.desc}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================================================================== */}
      {/* ACCESSIBILITY BANNER                                               */}
      {/* ================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pb-24 lg:pb-32">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE }}
          className="relative rounded-[2.5rem] overflow-hidden border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-8 lg:p-14"
        >
          <div className="absolute inset-0 -z-10">
            <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-cyan-500/[0.08] rounded-full blur-3xl" />
            <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] bg-blue-500/[0.06] rounded-full blur-3xl" />
          </div>

          <div className="grid lg:grid-cols-[auto_1fr] items-center gap-10">
            <div className="relative w-24 h-24 rounded-3xl bg-cyan-500/10 ring-2 ring-cyan-500/20 grid place-items-center text-cyan-500 shadow-lg shadow-cyan-500/10">
              <Accessibility className="h-12 w-12" strokeWidth={2.2} />
              <span className="absolute -inset-2 rounded-3xl ring-1 ring-cyan-500/20" />
            </div>

            <div>
              <Badge
                variant="brand"
                className="mb-4 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] rounded-full"
              >
                Inclusive by Design
              </Badge>
              <h2 className="text-3xl lg:text-4xl font-black font-display tracking-tight mb-4">
                An Accessible Campus for{" "}
                <span className="gradient-text">Every Student</span>
              </h2>
              <p className="text-[var(--fg-muted)] text-lg leading-relaxed font-medium max-w-2xl mb-6">
                We believe a great school must be a welcoming one. From
                wheelchair-accessible entrances to dedicated accessible
                parking, our campus is built so that every member of our
                community can move, learn, and belong with dignity.
              </p>
              <div className="flex flex-wrap gap-3">
                {[
                  "Wheelchair-accessible entrance",
                  "Accessible parking lot",
                  "Safe, monitored campus",
                  "Inclusive learning spaces",
                ].map((item, i) => (
                  <div
                    key={i}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--bg-soft)] border border-[var(--border)] text-sm font-bold text-[var(--fg-muted)]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-cyan-500" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ================================================================== */}
      {/* GOVERNANCE + CONTACT                                               */}
      {/* ================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pb-24 lg:pb-32">
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-6">
          {/* Governance */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: EASE }}
            className="relative rounded-[2.5rem] overflow-hidden border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-8 lg:p-12"
          >
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-brand-500/[0.08] rounded-full blur-3xl" />

            <div className="relative w-16 h-16 rounded-2xl bg-brand-500/10 ring-1 ring-brand-500/20 grid place-items-center mb-8 text-brand-500">
              <Landmark className="h-8 w-8" strokeWidth={2.5} />
            </div>

            <h3 className="text-3xl font-black mb-4 tracking-tight">
              Governed by the District Administration
            </h3>
            <p className="text-[var(--fg-muted)] text-lg leading-relaxed font-medium mb-6 max-w-2xl">
              Netrokona Collectorate School is a public institution operated
              directly by the District Administration of Netrokona. This
              ensures transparency, accountability, and a commitment to
              serving the community — not a profit margin.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 mt-8">
              {[
                {
                  icon: ShieldCheck,
                  label: "EIIN",
                  value: SCHOOL.eiin,
                },
                {
                  icon: Calendar,
                  label: "Established",
                  value: String(SCHOOL.established),
                },
                {
                  icon: MapPin,
                  label: "Location",
                  value: "Ward 07, Netrokona Sadar",
                },
                {
                  icon: Mountain,
                  label: "Region",
                  value: SCHOOL.division,
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-4 rounded-2xl bg-[var(--bg-soft)] border border-[var(--border)]"
                >
                  <item.icon className="h-5 w-5 text-brand-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--fg-muted)]">
                      {item.label}
                    </p>
                    <p className="text-sm font-bold text-[var(--fg)] mt-0.5">
                      {item.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Contact */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
            className="relative rounded-[2.5rem] overflow-hidden border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-8 lg:p-10 flex flex-col"
          >
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-amber-500/[0.06] rounded-full blur-3xl" />

            <div className="relative w-16 h-16 rounded-2xl bg-amber-500/10 ring-1 ring-amber-500/20 grid place-items-center mb-8 text-amber-500">
              <Phone className="h-8 w-8" strokeWidth={2.5} />
            </div>

            <h3 className="text-2xl font-black mb-2 tracking-tight">
              Reach Out to Us
            </h3>
            <p className="text-sm text-[var(--fg-muted)] font-medium mb-6">
              Have a question about admissions, results, or the campus? We're
              just a call or message away.
            </p>

            <div className="space-y-3 flex-1">
              <a
                href={`tel:${SCHOOL.phone.replace(/\s/g, "")}`}
                className="group flex items-center gap-3 p-4 rounded-2xl bg-[var(--bg-soft)] border border-[var(--border)] hover:border-amber-500/40 hover:bg-amber-500/5 transition-all duration-300"
              >
                <span className="grid place-items-center w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/20 group-hover:scale-110 transition-transform">
                  <Phone className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--fg-muted)]">
                    Call
                  </p>
                  <p className="text-sm font-bold text-[var(--fg)] truncate">
                    {SCHOOL.phone}
                  </p>
                </div>
              </a>

              <a
                href={`mailto:${SCHOOL.email}`}
                className="group flex items-center gap-3 p-4 rounded-2xl bg-[var(--bg-soft)] border border-[var(--border)] hover:border-amber-500/40 hover:bg-amber-500/5 transition-all duration-300"
              >
                <span className="grid place-items-center w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/20 group-hover:scale-110 transition-transform">
                  <Mail className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--fg-muted)]">
                    Email
                  </p>
                  <p className="text-sm font-bold text-[var(--fg)] truncate">
                    {SCHOOL.email}
                  </p>
                </div>
              </a>

              <a
                href={SCHOOL.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 p-4 rounded-2xl bg-[var(--bg-soft)] border border-[var(--border)] hover:border-amber-500/40 hover:bg-amber-500/5 transition-all duration-300"
              >
                <span className="grid place-items-center w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/20 group-hover:scale-110 transition-transform">
                  <Facebook className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--fg-muted)]">
                    Facebook
                  </p>
                  <p className="text-sm font-bold text-[var(--fg)] truncate">
                    Official Page
                  </p>
                </div>
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* FINAL CTA                                                          */}
      {/* ================================================================== */}
      <section className="premium-page-shell relative max-w-7xl mx-auto px-4 lg:px-8 pb-24 lg:pb-32">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE }}
          className="relative overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--card)]/60 backdrop-blur-md p-10 lg:p-16 text-center"
        >
          <div className="absolute inset-0 -z-10">
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-brand-500/[0.08] rounded-full blur-3xl" />
            <div className="absolute -bottom-32 left-1/4 w-[500px] h-[500px] bg-amber-500/[0.06] rounded-full blur-3xl" />
            <div className="absolute -bottom-32 right-1/4 w-[500px] h-[500px] bg-blue-500/[0.06] rounded-full blur-3xl" />
          </div>

          <Badge
            variant="brand"
            className="mb-6 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] rounded-full shadow-lg shadow-brand-500/20 backdrop-blur-md"
          >
            <Flame className="h-3.5 w-3.5 mr-2" />
            Be Part of the Story
          </Badge>

          <h2 className="text-4xl lg:text-6xl font-black font-display leading-[1.05] tracking-tight mb-6 max-w-3xl mx-auto">
            Help Us Write the{" "}
            <span className="gradient-text">Next Chapter</span>
          </h2>

          <p className="text-lg text-[var(--fg-muted)] font-medium leading-relaxed max-w-2xl mx-auto mb-10">
            Whether you're a prospective student, a parent, an alumnus, or a
            partner in our mission — there's a place for you at Netrakona
            Collectorate School.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/admissions">
              <Button
                size="lg"
                className="gradient-brand shadow-glow rounded-xl group/cta"
              >
                Start Your Application
                <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover/cta:translate-x-1" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="rounded-xl">
                Talk to Us
              </Button>
            </Link>
          </div>

          {/* decorative floating icons */}
          <div className="pointer-events-none absolute inset-0 -z-[1]">
            <Star className="absolute top-10 left-10 h-6 w-6 text-amber-500/20" />
            <Compass className="absolute bottom-12 right-12 h-8 w-8 text-blue-500/20" />
            <Globe className="absolute top-16 right-20 h-6 w-6 text-emerald-500/20" />
            <Flame className="absolute bottom-16 left-24 h-6 w-6 text-rose-500/20" />
          </div>
        </motion.div>
      </section>
    </>
  );
}
