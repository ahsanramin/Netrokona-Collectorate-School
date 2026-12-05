"use client";

/* Aurum Prime X component layer — premium navy, emerald, gold and cream design. */

import { usePathname } from "next/navigation";
import { Navbar } from "./navbar";
import { Footer } from "./footer";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Check if we are anywhere inside the dashboard area
  const isDashboard = pathname?.startsWith("/dashboard");

  // =========================================
  // DASHBOARD MODE (Barebones — no chrome, no transitions)
  // =========================================
  if (isDashboard) {
    return <>{children}</>;
  }

  // =========================================
  // PUBLIC SITE MODE (Full Chrome + Premium Transitions)
  // =========================================
  return (
    <>
      <Navbar />

      <main className="relative min-h-screen flex-1 pt-24">{children}</main>

      <Footer />
    </>
  );
}