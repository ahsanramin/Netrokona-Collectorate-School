"use client";

/* Aurum Prime X dashboard layer — premium navy, emerald, gold and cream design. */

/* ==========================================================================
 *  NETROKONA COLLECTORATE SCHOOL — DASHBOARD LAYOUT (AURUM PRIME X EDITION)
 *  ==========================================================================
 *  File: src/app/dashboard/layout.tsx
 *  Institution: Netrokona Collectorate School (EIIN 138346 · est. 2016)
 *  Language: 100% English
 *  Aesthetic: Navy · Emerald · Gold · Cream
 *  ========================================================================== */

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ImageIcon,
  Calendar,
  LogOut,
  Trophy,
  FileText,
  Bell,
  Building2,
  GraduationCap,
  Mail,
  UserCog,
  Settings,
  Menu,
  X,
  Home,
  ExternalLink,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
  User as UserIcon,
  Activity,
  BookOpen,
  HelpCircle,
  Info,
  Zap,
  RefreshCw,
  Command,
  Plus,
  Globe,
  Clock,
  Hash,
} from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/hooks/use-session";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

/* ==========================================================================
 *  SECTION 1: CONSTANTS
 *  ========================================================================== */

const EASE = [0.22, 1, 0.36, 1] as const;

const LOGO = "https://i.ibb.co.com/DBVgsGm/LOGO-2.jpg";
const VERSION = "v8.0.1";
const EDITION = "Aurum Prime X";

const SCHOOL = {
  name: "Netrokona Collectorate School",
  short: "Netrokona Collectorate",
  eiin: "138346",
  established: "2016",
  motto: "Knowledge · Discipline · Service",
  email: "netrakonacollectorate2016@gmail.com",
};

const SIDEBAR_COLLAPSED_KEY = "ncs-dashboard-collapsed";
const SECTIONS_OPEN_KEY = "ncs-dashboard-sections";

/* ==========================================================================
 *  SECTION 2: TYPES
 *  ========================================================================== */

type NavIcon = React.ComponentType<{
  className?: string;
  strokeWidth?: number;
}>;

type NavItem = {
  href: string;
  label: string;
  icon: NavIcon;
  badge?: string | number;
  soon?: boolean;
  exact?: boolean;
};

type NavSection = {
  id: string;
  label: string;
  icon: NavIcon;
  items: NavItem[];
};

/* ==========================================================================
 *  SECTION 3: NAVIGATION CONFIG
 *  ========================================================================== */

const ADMIN_SECTIONS: NavSection[] = [
  {
    id: "main",
    label: "Main",
    icon: LayoutDashboard,
    items: [
      {
        href: "/dashboard/admin",
        label: "Overview",
        icon: LayoutDashboard,
        exact: true,
      },
      {
        href: "/dashboard/admin/profile",
        label: "My Profile",
        icon: UserIcon,
      },
    ],
  },
  {
    id: "content",
    label: "Content",
    icon: BookOpen,
    items: [
      { href: "/dashboard/admin/notices", label: "Notices", icon: Bell },
      { href: "/dashboard/admin/articles", label: "Articles", icon: FileText },
      { href: "/dashboard/admin/gallery", label: "Gallery", icon: ImageIcon },
      { href: "/dashboard/admin/events", label: "Events", icon: Calendar },
      {
        href: "/dashboard/admin/achievements",
        label: "Achievements",
        icon: Trophy,
      },
    ],
  },
  {
    id: "people",
    label: "People",
    icon: Users,
    items: [
      { href: "/dashboard/admin/teachers", label: "Faculty", icon: Users },
      {
        href: "/dashboard/admin/governing-body",
        label: "Governing Body",
        icon: Building2,
      },
      { href: "/dashboard/admin/users", label: "Users", icon: UserCog },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    icon: Activity,
    items: [
      {
        href: "/dashboard/admin/admissions",
        label: "Admissions",
        icon: GraduationCap,
      },
      { href: "/dashboard/admin/contacts", label: "Contacts", icon: Mail },
      { href: "/dashboard/admin/reviews", label: "Reviews", icon: Mail },
      { href: "/dashboard/admin/ems", label: "EMS", icon: GraduationCap },
    ],
  },
  {
    id: "system",
    label: "System",
    icon: Settings,
    items: [
      {
        href: "/dashboard/admin/settings",
        label: "Settings",
        icon: Settings,
      },
    ],
  },
];

const MEMBER_SECTIONS: NavSection[] = [
  {
    id: "main",
    label: "My Account",
    icon: LayoutDashboard,
    items: [
      {
        href: "/dashboard/member",
        label: "Dashboard",
        icon: LayoutDashboard,
        exact: true,
      },
      {
        href: "/dashboard/member/profile",
        label: "My Profile",
        icon: UserIcon,
      },
    ],
  },
  {
    id: "explore",
    label: "Explore",
    icon: Globe,
    items: [
      { href: "/notices", label: "School Notices", icon: Bell },
      { href: "/blog", label: "Articles", icon: FileText },
      { href: "/events", label: "Events", icon: Calendar },
      { href: "/teachers", label: "Faculty", icon: Users },
      { href: "/gallery", label: "Gallery", icon: ImageIcon },
    ],
  },
  {
    id: "support",
    label: "Support",
    icon: HelpCircle,
    items: [
      { href: "/contact", label: "Contact School", icon: Mail },
      { href: "/privacy", label: "Privacy Policy", icon: ShieldCheck },
      { href: "/terms", label: "Terms of Service", icon: Info },
    ],
  },
];

/* ==========================================================================
 *  SECTION 4: MAIN LAYOUT
 *  ========================================================================== */

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth() as any;
  const isAdmin = auth?.isAdmin ?? false;
  const user = auth?.user ?? null;
  const prefersReducedMotion = useReducedMotion() ?? false;

  /* -------------------- State -------------------- */
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [expandedSections, setExpandedSections] = useState<string[]>([
    "main",
    "content",
    "people",
    "operations",
    "system",
  ]);

  /* -------------------- Load persisted preferences -------------------- */
  useEffect(() => {
    try {
      const savedCollapsed = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
      if (savedCollapsed === "true") setIsCollapsed(true);
      const savedSections = localStorage.getItem(SECTIONS_OPEN_KEY);
      if (savedSections) {
        const parsed = JSON.parse(savedSections);
        if (Array.isArray(parsed)) setExpandedSections(parsed);
      }
    } catch {
      /* noop */
    }
  }, []);

  /* -------------------- Persist preferences -------------------- */
  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(isCollapsed));
    } catch {
      /* noop */
    }
  }, [isCollapsed]);

  useEffect(() => {
    try {
      localStorage.setItem(
        SECTIONS_OPEN_KEY,
        JSON.stringify(expandedSections)
      );
    } catch {
      /* noop */
    }
  }, [expandedSections]);

  /* -------------------- Close mobile menu on route change -------------------- */
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  /* -------------------- Keyboard shortcuts -------------------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Cmd/Ctrl+B → toggle sidebar collapse
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setIsCollapsed((c) => !c);
      }
      // Esc → close mobile menu
      if (e.key === "Escape") setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* -------------------- Sections -------------------- */
  const sections = useMemo(
    () => (isAdmin ? ADMIN_SECTIONS : MEMBER_SECTIONS),
    [isAdmin]
  );

  const allItems = useMemo(
    () => sections.flatMap((s) => s.items),
    [sections]
  );

  /* -------------------- Active detection -------------------- */
  const isItemActive = (href: string, exact?: boolean) => {
    if (!pathname) return false;
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  };

  const activeItem = useMemo(
    () => allItems.find((i) => isItemActive(i.href, i.exact)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allItems, pathname]
  );

  /* -------------------- User display -------------------- */
  const userInitials = useMemo(() => {
    const source = user?.name || user?.email || "U";
    return source
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
  }, [user]);

  const userName = user?.name || "User";
  const userEmail = user?.email || "user@example.com";

  /* -------------------- Handlers -------------------- */
  const toggleSection = (sectionId: string) => {
    if (isCollapsed) return;
    setExpandedSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
      router.push("/");
    } catch (err) {
    }
  };

  const openCommandPalette = () => {
    // Dispatch a synthetic ⌘K / Ctrl+K to trigger the global CommandPaletteProvider
    const isMac =
      typeof navigator !== "undefined" &&
      /Mac|iPhone|iPad/.test(navigator.platform);
    const event = new KeyboardEvent("keydown", {
      key: "k",
      metaKey: isMac,
      ctrlKey: !isMac,
      bubbles: true,
    });
    document.dispatchEvent(event);
  };

  /* ==========================================================================
   *  RENDER
   *  ========================================================================== */
  return (
    <AuthGuard>
      <div className="relative flex h-screen bg-[var(--bg)] overflow-hidden">

        {/* ================================================================
         *  AMBIENT BACKGROUND
         *  ================================================================ */}
        <div className="absolute inset-0 -z-20 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-brand-500/[0.04] rounded-full blur-[140px]" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-amber-500/[0.03] rounded-full blur-[120px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/[0.02] rounded-full blur-[160px]" />
        </div>

        {/* ================================================================
         *  MOBILE BACKDROP
         *  ================================================================ */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-md z-40 lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* ================================================================
         *  SIDEBAR
         *  ================================================================ */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 bg-[var(--card)]/75 backdrop-blur-2xl border-r border-[var(--border)] flex flex-col transition-all duration-500 shadow-2xl shadow-black/[0.06]",
            isCollapsed ? "w-20" : "w-72",
            isMobileMenuOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          )}
          style={{ transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)" }}
        >
          {/* Right hairline edge-light */}
          <div className="absolute top-0 right-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[var(--border)] to-transparent pointer-events-none" />

          {/* ============================================================
           *  LOGO / BRAND AREA
           *  ============================================================ */}
          <Link
            href="/"
            className={cn(
              "relative flex items-center gap-3 border-b border-[var(--border)] hover:bg-[var(--bg-soft)]/50 transition-colors group",
              isCollapsed ? "justify-center px-3 py-5" : "px-6 py-6"
            )}
          >
            {/* Top hairline */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent pointer-events-none" />

            <div className="relative shrink-0">
              <div className="absolute inset-0 -m-1 rounded-xl bg-[var(--primary)]/20 blur-md opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-[var(--border)] ring-1 ring-inset ring-white/20 bg-white group-hover:scale-105 transition-transform duration-500">
                <Image
                  src={LOGO}
                  alt={`${SCHOOL.short} Logo`}
                  fill
                  className="object-cover"
                 
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              {!isCollapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  className="min-w-0"
                >
                  <p className="font-extrabold text-base leading-tight gradient-text tracking-tight truncate">
                    {SCHOOL.short}
                  </p>
                  <p className="text-[9px] font-black text-[var(--fg-muted)] tracking-[0.22em] uppercase mt-0.5">
                    Dashboard
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>

          {/* ============================================================
           *  MOBILE CLOSE
           *  ============================================================ */}
          <div className="flex lg:hidden items-center justify-between p-4 border-b border-[var(--border)]">
            <span className="text-[10px] font-black text-[var(--fg-muted)] uppercase tracking-[0.18em]">
              Navigation
            </span>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-2 rounded-lg bg-[var(--bg-soft)]/80 text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary)]/10 transition-colors ring-1 ring-inset ring-[var(--border)]"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" strokeWidth={2.5} />
            </button>
          </div>

          {/* ============================================================
           *  SCROLLABLE NAV
           *  ============================================================ */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4">

            {/* ------ User Profile Card ------ */}
            <div
              className={cn(
                "relative mb-4 rounded-2xl bg-gradient-to-br from-[var(--bg-soft)]/80 via-[var(--bg-soft)]/40 to-[var(--card)]/60 border border-[var(--border)] overflow-hidden transition-all duration-300",
                isCollapsed ? "p-2" : "p-4"
              )}
            >
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-500/30 to-transparent" />
              <div className="absolute -top-8 -right-8 w-24 h-24 bg-brand-500/[0.06] rounded-full blur-2xl pointer-events-none" />

              <div
                className={cn(
                  "relative flex items-center gap-3",
                  isCollapsed ? "justify-center" : ""
                )}
              >
                <div className="relative shrink-0">
                  <div className="absolute inset-0 -m-1 bg-brand-500/20 rounded-full blur-md" />
                  <div className="relative w-10 h-10 rounded-full gradient-brand text-white grid place-items-center font-black text-sm ring-2 ring-white/20 shadow-lg overflow-hidden">
                    {user?.image ? <img src={user.image} alt={userName} className="w-full h-full object-cover" /> : userInitials}
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[var(--card)] shadow-md" />
                </div>

                <AnimatePresence mode="wait">
                  {!isCollapsed && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.2 }}
                      className="min-w-0 flex-1"
                    >
                      <p className="text-[13px] font-black text-[var(--fg)] truncate leading-tight">
                        {userName}
                      </p>
                      <p className="text-[10px] text-[var(--fg-muted)] truncate font-medium">
                        {userEmail}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {!isCollapsed && (
                <div className="relative mt-3 pt-3 border-t border-[var(--border)] flex items-center justify-between">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-brand-500/10 ring-1 ring-brand-500/20 text-[8px] font-black uppercase tracking-[0.16em] text-brand-500">
                    {isAdmin ? (
                      <>
                        <ShieldCheck className="h-2.5 w-2.5" strokeWidth={2.5} />
                        Admin
                      </>
                    ) : (
                      <>
                        <UserIcon className="h-2.5 w-2.5" strokeWidth={2.5} />
                        Member
                      </>
                    )}
                  </div>
                  <span className="text-[8px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] opacity-60">
                    EIIN {SCHOOL.eiin}
                  </span>
                </div>
              )}
            </div>

            {/* ------ Search / Command Palette ------ */}
            <button
              onClick={openCommandPalette}
              className={cn(
                "group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[var(--card)]/60 border border-[var(--border)] hover:border-brand-500/40 hover:bg-[var(--card)] transition-all duration-300 mb-4",
                isCollapsed ? "justify-center" : ""
              )}
              title="Search (⌘K)"
            >
              <Search
                className="h-4 w-4 text-[var(--fg-muted)] group-hover:text-[var(--primary)] shrink-0 transition-colors"
                strokeWidth={2.5}
              />
              {!isCollapsed && (
                <>
                  <span className="text-[11px] font-bold text-[var(--fg-muted)] group-hover:text-[var(--fg)] flex-1 text-left transition-colors">
                    Search…
                  </span>
                  <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[var(--bg-soft)] border border-[var(--border)] text-[9px] font-mono font-black text-[var(--fg-muted)] opacity-70">
                    ⌘K
                  </kbd>
                </>
              )}
            </button>

            {/* ------ Back to Home ------ */}
            <Link
              href="/"
              className={cn(
                "group relative flex items-center gap-3 rounded-xl font-bold transition-all duration-300 bg-[var(--bg-soft)]/60 border border-[var(--border)] ring-1 ring-inset ring-white/[0.04] hover:bg-[var(--card)] hover:border-[var(--primary)]/40 hover:shadow-md hover:-translate-y-0.5 mb-4",
                isCollapsed ? "justify-center p-3" : "justify-between px-4 py-3"
              )}
              title="Back to Home"
            >
              <div className="flex items-center gap-3 relative z-10 min-w-0">
                <div className="p-1.5 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] ring-1 ring-inset ring-[var(--primary)]/20 group-hover:scale-110 transition-transform duration-300 shrink-0">
                  <Home className="h-4 w-4" strokeWidth={2.5} />
                </div>
                {!isCollapsed && (
                  <span className="text-sm tracking-tight text-[var(--fg)] group-hover:text-[var(--primary)] transition-colors truncate">
                    Back to Home
                  </span>
                )}
              </div>
              {!isCollapsed && (
                <ExternalLink
                  className="h-3.5 w-3.5 text-[var(--fg-muted)] opacity-50 group-hover:opacity-100 group-hover:text-[var(--primary)] transition-all duration-300 relative z-10 shrink-0"
                  strokeWidth={2.5}
                />
              )}
            </Link>

            {/* ------ Grouped Navigation Sections ------ */}
            <nav className="space-y-2">
              {sections.map((section) => {
                const SectionIcon = section.icon;
                const isExpanded = expandedSections.includes(section.id);
                const hasActiveChild = section.items.some((i) =>
                  isItemActive(i.href, i.exact)
                );

                return (
                  <div key={section.id}>
                    {/* Section header */}
                    {!isCollapsed && (
                      <button
                        onClick={() => toggleSection(section.id)}
                        className={cn(
                          "group/sec w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-[0.18em] transition-colors",
                          hasActiveChild
                            ? "text-[var(--primary)]"
                            : "text-[var(--fg-muted)]/70 hover:text-[var(--fg)]"
                        )}
                      >
                        <SectionIcon
                          className="h-2.5 w-2.5 shrink-0"
                          strokeWidth={2.5}
                        />
                        <span className="flex-1 text-left truncate">
                          {section.label}
                        </span>
                        <ChevronDown
                          className={cn(
                            "h-2.5 w-2.5 shrink-0 transition-transform duration-300",
                            isExpanded ? "" : "-rotate-90"
                          )}
                          strokeWidth={2.5}
                        />
                      </button>
                    )}

                    {/* Section items */}
                    <AnimatePresence initial={false}>
                      {(isExpanded || isCollapsed) && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.25,
                            ease: EASE,
                          }}
                          className="overflow-hidden"
                        >
                          <div
                            className={cn(
                              "space-y-0.5",
                              !isCollapsed && "pl-2 pt-1 pb-1"
                            )}
                          >
                            {section.items.map((l) => {
                              const isActive = isItemActive(l.href, l.exact);
                              const ItemIcon = l.icon;

                              return (
                                <Link
                                  key={l.href}
                                  href={l.href}
                                  className={cn(
                                    "relative flex items-center gap-3 rounded-xl font-bold transition-all duration-300 group overflow-hidden",
                                    isCollapsed
                                      ? "justify-center px-2 py-3"
                                      : "px-4 py-2.5",
                                    isActive
                                      ? "text-white shadow-lg shadow-brand-500/25 ring-1 ring-inset ring-white/20"
                                      : "text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-soft)]/60"
                                  )}
                                  title={isCollapsed ? l.label : undefined}
                                >
                                  {isActive && (
                                    <motion.div
                                      layoutId="activeNavItem"
                                      className="absolute inset-0 gradient-brand -z-10"
                                      transition={{
                                        type: "spring",
                                        stiffness: 380,
                                        damping: 30,
                                      }}
                                    />
                                  )}
                                  {isActive && (
                                    <div className="absolute inset-0 bg-gradient-to-br from-white/[0.15] via-transparent to-transparent -z-10 pointer-events-none" />
                                  )}

                                  <ItemIcon
                                    className={cn(
                                      "h-4.5 w-4.5 shrink-0 transition-transform duration-300",
                                      isActive
                                        ? "text-white scale-110"
                                        : "text-[var(--fg-muted)] group-hover:text-[var(--primary)] group-hover:scale-110"
                                    )}
                                    strokeWidth={2.5}
                                  />

                                  {!isCollapsed && (
                                    <>
                                      <span className="tracking-tight text-[13px] truncate">
                                        {l.label}
                                      </span>
                                      {l.badge && (
                                        <span
                                          className={cn(
                                            "ml-auto text-[9px] font-mono font-black px-1.5 py-0.5 rounded",
                                            isActive
                                              ? "bg-white/20 text-white"
                                              : "bg-[var(--bg-soft)] text-[var(--fg-muted)]"
                                          )}
                                        >
                                          {l.badge}
                                        </span>
                                      )}
                                      {isActive && !l.badge && (
                                        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-sm" />
                                      )}
                                    </>
                                  )}
                                </Link>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>

            {/* ------ Help / Support Card ------ */}
            {!isCollapsed && (
              <div className="relative mt-4 rounded-2xl bg-gradient-to-br from-amber-500/[0.06] via-[var(--card)]/40 to-brand-500/[0.03] border border-amber-500/20 overflow-hidden p-3.5">
                <div className="absolute -top-6 -right-6 w-16 h-16 bg-amber-500/[0.08] rounded-full blur-xl pointer-events-none" />
                <div className="relative flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/15 ring-1 ring-amber-500/25 text-amber-600 grid place-items-center shrink-0">
                    <HelpCircle className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-black text-[var(--fg)] leading-tight mb-0.5">
                      Need help?
                    </p>
                    <p className="text-[10px] text-[var(--fg-muted)] font-medium leading-snug mb-1.5">
                      Reach our support team anytime.
                    </p>
                    <a
                      href={`mailto:${SCHOOL.email}`}
                      className="inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.14em] font-black text-amber-600 hover:text-amber-700 transition-colors"
                    >
                      Contact
                      <ChevronRight className="h-2.5 w-2.5" strokeWidth={2.5} />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ============================================================
           *  FOOTER — SIGN OUT + VERSION
           *  ============================================================ */}
          <div className="relative p-3 sm:p-4 border-t border-[var(--border)] bg-[var(--bg)]/30 space-y-2">

            {/* Collapse toggle (desktop only) */}
            <button
              onClick={() => setIsCollapsed((c) => !c)}
              className={cn(
                "hidden lg:flex w-full items-center gap-3 rounded-xl font-bold text-[var(--fg-muted)] hover:text-[var(--primary)] hover:bg-[var(--bg-soft)]/60 transition-all duration-300 px-3 py-2",
                isCollapsed ? "justify-center" : "justify-between"
              )}
              title={isCollapsed ? "Expand sidebar (⌘B)" : "Collapse sidebar (⌘B)"}
            >
              <div className="flex items-center gap-3">
                {isCollapsed ? (
                  <PanelLeftOpen
                    className="h-4 w-4 shrink-0"
                    strokeWidth={2.5}
                  />
                ) : (
                  <PanelLeftClose
                    className="h-4 w-4 shrink-0"
                    strokeWidth={2.5}
                  />
                )}
                {!isCollapsed && (
                  <span className="text-[11px] tracking-tight">
                    Collapse
                  </span>
                )}
              </div>
              {!isCollapsed && (
                <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-soft)] border border-[var(--border)] text-[9px] font-mono font-black opacity-60">
                  ⌘B
                </kbd>
              )}
            </button>

            {/* Sign Out */}
            <button
              onClick={handleSignOut}
              className={cn(
                "group relative w-full flex items-center gap-3 rounded-xl font-bold text-red-500 bg-transparent hover:bg-red-500/[0.08] border border-transparent hover:border-red-500/25 transition-all duration-300 overflow-hidden",
                isCollapsed ? "justify-center px-2 py-3" : "px-4 py-3"
              )}
              title="Sign Out"
            >
              <div className="absolute -top-6 -right-6 w-16 h-16 bg-red-500/[0.15] rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <LogOut
                className={cn(
                  "h-4.5 w-4.5 relative transition-transform duration-300 shrink-0",
                  isCollapsed
                    ? "group-hover:scale-110"
                    : "group-hover:-translate-x-1"
                )}
                strokeWidth={2.5}
              />
              {!isCollapsed && (
                <span className="relative tracking-tight text-[13px]">
                  Sign Out
                </span>
              )}
            </button>

            {/* Version footer */}
            {!isCollapsed && (
              <div className="relative pt-2 border-t border-[var(--border)]">
                <div className="flex items-center justify-between text-[8px] uppercase tracking-[0.16em] font-black text-[var(--fg-muted)] opacity-50">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-2 w-2 text-amber-500" strokeWidth={2.5} />
                    {EDITION}
                  </span>
                  <span className="font-mono">{VERSION}</span>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* ================================================================
         *  MAIN CONTENT
         *  ================================================================ */}
        <main
          className={cn(
            "relative flex-1 w-full transition-all duration-500 flex flex-col h-screen overflow-hidden",
            isCollapsed ? "lg:ml-20" : "lg:ml-72"
          )}
          style={{ transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)" }}
        >

          {/* ============================================================
           *  MOBILE TOPBAR
           *  ============================================================ */}
          <div className="lg:hidden p-4 pb-0 shrink-0 z-30 relative">
            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--card)]/80 backdrop-blur-md shadow-sm text-sm font-bold text-[var(--fg)] ring-1 ring-inset ring-white/[0.04] hover:bg-[var(--card)] hover:border-[var(--primary)]/30 transition-all duration-300 group"
                aria-label="Open menu"
              >
                <Menu
                  className="h-4 w-4 text-[var(--primary)] group-hover:scale-110 transition-transform"
                  strokeWidth={2.5}
                />
                <span className="tracking-tight">Menu</span>
              </button>

              {activeItem && (
                <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--card)]/80 backdrop-blur-md border border-[var(--border)] text-[10px] font-black uppercase tracking-[0.14em] text-[var(--fg-muted)] max-w-[50%]">
                  <activeItem.icon
                    className="h-3 w-3 text-[var(--primary)] shrink-0"
                    strokeWidth={2.5}
                  />
                  <span className="truncate">{activeItem.label}</span>
                </div>
              )}
            </div>
          </div>

          {/* ============================================================
           *  DESKTOP TOPBAR
           *  ============================================================ */}
          <div className="hidden lg:flex items-center justify-between px-8 py-4 shrink-0 border-b border-[var(--border)]/60 bg-[var(--bg)]/40 backdrop-blur-md z-20 relative">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-[11px] font-bold">
              <Link
                href="/dashboard"
                className="text-[var(--fg-muted)] hover:text-[var(--primary)] transition-colors"
              >
                Dashboard
              </Link>
              {activeItem && (
                <>
                  <ChevronRight
                    className="h-3 w-3 text-[var(--fg-muted)] opacity-40"
                    strokeWidth={2.5}
                  />
                  <span className="text-[var(--fg)] font-black tracking-tight">
                    {activeItem.label}
                  </span>
                </>
              )}
            </div>

            {/* Quick actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={openCommandPalette}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--card)]/70 border border-[var(--border)] hover:border-brand-500/40 hover:bg-[var(--card)] text-[10px] uppercase tracking-[0.14em] font-black text-[var(--fg-muted)] hover:text-[var(--primary)] transition-all duration-300"
              >
                <Search className="h-3 w-3" strokeWidth={2.5} />
                Search
                <kbd className="ml-1 px-1.5 py-0.5 rounded bg-[var(--bg-soft)] border border-[var(--border)] text-[9px] font-mono font-black opacity-60">
                  ⌘K
                </kbd>
              </button>

              <Link
                href="/dashboard/admin/notices"
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[var(--card)]/70 border border-[var(--border)] hover:border-brand-500/40 hover:bg-[var(--card)] text-[var(--fg-muted)] hover:text-[var(--primary)] transition-all duration-300"
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell className="h-4 w-4" strokeWidth={2.5} />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.8)] animate-pulse" />
              </Link>

              <div className="w-px h-6 bg-[var(--border)] mx-1" />

              <div className="flex items-center gap-2 px-2 py-1 rounded-lg">
                <div className="relative">
                  <div className="absolute inset-0 -m-0.5 bg-brand-500/20 rounded-full blur-sm" />
                  <div className="relative w-8 h-8 rounded-full gradient-brand text-white grid place-items-center font-black text-[10px] ring-1 ring-white/20 overflow-hidden">
                    {user?.image ? <img src={user.image} alt={userName} className="w-full h-full object-cover" /> : userInitials}
                  </div>
                </div>
                <div className="min-w-0 max-w-[160px]">
                  <p className="text-[11px] font-black text-[var(--fg)] truncate leading-tight">
                    {userName}
                  </p>
                  <p className="text-[9px] text-[var(--fg-muted)] truncate">
                    {isAdmin ? "Administrator" : "Member"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================
           *  SCROLLABLE CONTENT
           *  ============================================================ */}
          <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto scrollbar-thin relative z-10">
            <motion.div
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: 10 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              {children}
            </motion.div>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
