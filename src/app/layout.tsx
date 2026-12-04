/* ==========================================================================
 *  NETROKONA COLLECTORATE SCHOOL — ROOT LAYOUT (AURUM PRIME EDITION)
 *  ==========================================================================
 *  File: src/app/layout.tsx
 *  Institution: Netrokona Collectorate School (EIIN 138346 · est. 2016)
 *  Language: 100% English
 *  Aesthetic: Navy · Emerald · Gold · Cream
 *  ========================================================================== */

import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteChrome } from "@/components/layout/site-chrome";
import { ScrollProgress } from "@/components/scroll-progress";
import { BackToTop } from "@/components/ui/back-to-top";
import { CommandPaletteProvider } from "@/components/command-palette-provider";
import { TopLoader } from "@/components/ui/top-loader";
import { Toaster } from "sonner";

/* ==========================================================================
 *  SECTION 1: FONT LOADING (matches globals.css font variables)
 *  ========================================================================== */

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
  preload: true,
  weight: ["300", "400", "500", "600", "700", "800"],
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  preload: true,
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  // NOTE: `axes` omitted intentionally — Next.js 15 rejects combining
  // `axes` with a specific `weight` array for variable fonts. Default
  // optical sizing (opsz) is used, which is optimal for our headline-only
  // usage of Fraunces.
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
  preload: false,
  weight: ["400", "500", "600"],
});

/* ==========================================================================
 *  SECTION 2: SITE CONSTANTS
 *  ========================================================================== */

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://netrokona-collectorate-school.vercel.app";
const SITE_NAME = "Netrokona Collectorate School";
const SITE_SHORT = "Netrokona Collectorate";
const SITE_TAGLINE =
  "The Only Secondary School Run by Netrokona District Administration";
const SITE_MOTTO = "Knowledge · Discipline · Service";
const SITE_EIIN = "138346";
const SITE_ESTABLISHED = "2016";
const SITE_LOGO = "https://i.ibb.co.com/DBVgsGm/LOGO-2.jpg";
const SITE_HERO_1 = "https://i.ibb.co.com/HpqZbmx7/Whats-App-Image-2026-12-03-at-21-18-09.jpg";
const SITE_HERO_2 = "https://i.ibb.co.com/DH1WDMGb/netrokona-collectorate-school-photo-1.jpg";
const SITE_HERO_3 = "https://i.ibb.co.com/7xsgCQCG/netrokona-collectorate-school-photo-3.jpg";

const SITE_PHONE = "+880 1793-716822";
const SITE_PHONE_TEL = "+8801793716822";
const SITE_EMAIL = "netrakonacollectorate2016@gmail.com";
const SITE_FACEBOOK =
  "https://www.facebook.com/p/Netrokona-Collectorate-School-100063856718814/";

const SITE_ADDRESS_STREET = "Old Collectorate Premises, Moktarpur";
const SITE_ADDRESS_LOCALITY = "Netrokona Sadar (Ward 07)";
const SITE_ADDRESS_REGION = "Netrokona, Mymensingh Division";
const SITE_ADDRESS_POSTAL = "2400";
const SITE_ADDRESS_COUNTRY = "BD";

const SITE_DESCRIPTION =
  "Netrokona Collectorate School is the only secondary school run by the Netrokona District Administration. Established in 2016, serving classes 6–10 with 600+ students, 19 dedicated teachers, and a 15,000 sq ft campus on 84.5 decimals of land.";

const SITE_KEYWORDS = [
  "Netrokona Collectorate School",
  "Netrokona Collectorate School EIIN 138346",
  "netrokonacollectorateschool",
  "Netrokona district school",
  "school in Netrokona Sadar",
  "only school run by district administration",
  "secondary school Netrokona",
  "classes 6 to 10 Netrokona",
  "best school in Netrokona",
  "admission Netrokona Collectorate",
  "Bangladesh secondary school",
  "Mymensingh division school",
  "government school Netrokona",
  "English version school Netrokona",
  "নেত্রকোনা কালেক্টরেট স্কুল",
];

/* ==========================================================================
 *  SECTION 3: VIEWPORT CONFIGURATION
 *  ========================================================================== */

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f5" },
    { media: "(prefers-color-scheme: dark)", color: "#050b14" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  minimumScale: 1,
  userScalable: true,
};

/* ==========================================================================
 *  SECTION 4: METADATA (comprehensive)
 *  ========================================================================== */

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  /* ---------- Core ---------- */
  title: {
    default: `${SITE_NAME} | EIIN ${SITE_EIIN} · Netrokona`,
    template: `%s | ${SITE_SHORT}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_SHORT,
  generator: "Next.js",
  category: "education",
  classification: "Educational Institution",
  creator: SITE_NAME,
  publisher: SITE_NAME,

  /* ---------- Authorship ---------- */
  authors: [
    { name: SITE_NAME, url: SITE_URL },
    { name: "Netrokona District Administration" },
  ],

  /* ---------- Keywords ---------- */
  keywords: SITE_KEYWORDS,

  /* ---------- Canonical & Alternates ---------- */
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/",
      "en-GB": "/",
      "x-default": "/",
    },
  },

  /* ---------- Robots ---------- */
  referrer: "origin-when-cross-origin",
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  /* ---------- Format detection ---------- */
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },

  /* ---------- Icons ---------- */
  icons: {
    icon: [
      { url: SITE_LOGO, sizes: "any", type: "image/jpeg" },
      { url: SITE_LOGO, sizes: "192x192", type: "image/jpeg" },
      { url: SITE_LOGO, sizes: "512x512", type: "image/jpeg" },
    ],
    shortcut: SITE_LOGO,
    apple: [{ url: SITE_LOGO, sizes: "180x180", type: "image/jpeg" }],
    other: [{ rel: "mask-icon", url: SITE_LOGO }],
  },

  /* ---------- Manifest ---------- */
  manifest: "/manifest.webmanifest",

  /* ---------- Open Graph ---------- */
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} | EIIN ${SITE_EIIN}`,
    description: SITE_DESCRIPTION,
    countryName: "Bangladesh",
    images: [
      {
        url: SITE_LOGO,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — Official Logo`,
        type: "image/jpeg",
      },
      {
        url: SITE_HERO_1,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — Campus`,
        type: "image/jpeg",
      },
      {
        url: SITE_HERO_2,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — Students`,
        type: "image/jpeg",
      },
      {
        url: SITE_HERO_3,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — Classroom Life`,
        type: "image/jpeg",
      },
    ],
  },

  /* ---------- Twitter / X ---------- */
  twitter: {
    card: "summary_large_image",
    site: "@ncs_netrokona",
    creator: "@ncs_netrokona",
    title: `${SITE_NAME} | EIIN ${SITE_EIIN}`,
    description:
      "The only secondary school run by the Netrokona District Administration. Classes 6–10 · Established 2016 · 600+ students.",
    images: [SITE_LOGO],
  },

  /* ---------- Apple Web App ---------- */
  appleWebApp: {
    capable: true,
    title: SITE_SHORT,
    statusBarStyle: "black-translucent",
    startupImage: [SITE_LOGO],
  },

  /* ---------- App Links ---------- */
  appLinks: {
    web: {
      url: SITE_URL,
      should_fallback: true,
    },
  },

  /* ---------- Verification (env-driven) ---------- */
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION,
    yahoo: process.env.NEXT_PUBLIC_YAHOO_VERIFICATION,
  },

  /* ---------- Other ---------- */
  other: {
    "fb:app_id": process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || "",
    "article:publisher": SITE_FACEBOOK,
    "og:street-address": SITE_ADDRESS_STREET,
    "og:locality": SITE_ADDRESS_LOCALITY,
    "og:region": SITE_ADDRESS_REGION,
    "og:postal-code": SITE_ADDRESS_POSTAL,
    "og:country-name": "Bangladesh",
    "geo.region": "BD-22",
    "geo.placename": "Netrokona",
    "geo.position": "24.8750;90.7333",
    ICBM: "24.8750, 90.7333",
  },
};

/* ==========================================================================
 *  SECTION 5: ROOT LAYOUT
 *  ========================================================================== */

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  /* ------------------------------------------------------------------------
   *  Structured Data (JSON-LD) — 6 linked entities:
   *  1. EducationalOrganization  (school identity)
   *  2. School                   (specific subtype with grades, students)
   *  3. WebSite                  (site + search action)
   *  4. GovernmentOrganization   (parent: District Administration)
   *  5. LocalBusiness            (address, geo, hours)
   *  6. BreadcrumbList           (root)
   * ------------------------------------------------------------------------ */
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      /* ---------- 1. Educational Organization ---------- */
      {
        "@type": "EducationalOrganization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: [SITE_SHORT, "NCS", "নেত্রকোণা কালেক্টরেট স্কুল"],
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: SITE_LOGO,
          width: 512,
          height: 512,
        },
        image: SITE_LOGO,
        description: SITE_DESCRIPTION,
        slogan: SITE_MOTTO,
        foundingDate: SITE_ESTABLISHED,
        foundingLocation: {
          "@type": "Place",
          name: "Netrokona, Mymensingh Division, Bangladesh",
        },
        identifier: [
          {
            "@type": "PropertyValue",
            name: "EIIN",
            value: SITE_EIIN,
          },
        ],
        address: {
          "@type": "PostalAddress",
          streetAddress: SITE_ADDRESS_STREET,
          addressLocality: SITE_ADDRESS_LOCALITY,
          addressRegion: SITE_ADDRESS_REGION,
          postalCode: SITE_ADDRESS_POSTAL,
          addressCountry: SITE_ADDRESS_COUNTRY,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 24.875,
          longitude: 90.7333,
        },
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: SITE_PHONE_TEL,
            contactType: "general",
            email: SITE_EMAIL,
            areaServed: "BD",
            availableLanguage: ["English", "Bengali"],
          },
          {
            "@type": "ContactPoint",
            telephone: SITE_PHONE_TEL,
            contactType: "admissions",
            email: SITE_EMAIL,
            areaServed: "BD",
            availableLanguage: ["English", "Bengali"],
          },
        ],
        sameAs: [SITE_FACEBOOK],
        parentOrganization: {
          "@id": `${SITE_URL}/#district-administration`,
        },
        accessibilityFeature: [
          "wheelchairAccessibleEntrance",
          "wheelchairAccessibleParking",
        ],
      },

      /* ---------- 2. School (specific subtype) ---------- */
      {
        "@type": "School",
        "@id": `${SITE_URL}/#school`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: SITE_LOGO,
        image: SITE_LOGO,
        description: SITE_DESCRIPTION,
        foundingDate: SITE_ESTABLISHED,
        address: {
          "@type": "PostalAddress",
          streetAddress: SITE_ADDRESS_STREET,
          addressLocality: SITE_ADDRESS_LOCALITY,
          addressRegion: SITE_ADDRESS_REGION,
          postalCode: SITE_ADDRESS_POSTAL,
          addressCountry: SITE_ADDRESS_COUNTRY,
        },
        telephone: SITE_PHONE_TEL,
        email: SITE_EMAIL,
        numberOfStudents: 600,
        numberOfEmployees: 19,
        educationalLevel: "Secondary",
        typicalAgeRange: "11-16",
        gender: "CoEd",
        areaServed: {
          "@type": "City",
          name: "Netrokona",
        },
        sameAs: [SITE_FACEBOOK],
        parentOrganization: {
          "@id": `${SITE_URL}/#district-administration`,
        },
      },

      /* ---------- 3. WebSite ---------- */
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        alternateName: SITE_SHORT,
        description: SITE_DESCRIPTION,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en",
        copyrightYear: new Date().getFullYear(),
        copyrightHolder: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },

      /* ---------- 4. Parent Organization ---------- */
      {
        "@type": "GovernmentOrganization",
        "@id": `${SITE_URL}/#district-administration`,
        name: "Netrokona District Administration",
        alternateName: "নেত্রকোণা জেলা প্রশাসন",
        url: "https://netrokona.gov.bd",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Netrokona",
          addressRegion: "Mymensingh Division",
          addressCountry: "BD",
        },
        parentOrganization: {
          "@type": "GovernmentOrganization",
          name: "Government of the People's Republic of Bangladesh",
        },
      },

      /* ---------- 5. Local Business ---------- */
      {
        "@type": "LocalBusiness",
        "@id": `${SITE_URL}/#local-business`,
        name: SITE_NAME,
        image: SITE_LOGO,
        url: SITE_URL,
        telephone: SITE_PHONE_TEL,
        email: SITE_EMAIL,
        priceRange: "Free",
        address: {
          "@type": "PostalAddress",
          streetAddress: SITE_ADDRESS_STREET,
          addressLocality: SITE_ADDRESS_LOCALITY,
          addressRegion: SITE_ADDRESS_REGION,
          postalCode: SITE_ADDRESS_POSTAL,
          addressCountry: SITE_ADDRESS_COUNTRY,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 24.875,
          longitude: 90.7333,
        },
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Sunday",
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
            ],
            opens: "09:00",
            closes: "16:00",
          },
        ],
      },

      /* ---------- 6. Breadcrumb List (root) ---------- */
      {
        "@type": "BreadcrumbList",
        "@id": `${SITE_URL}/#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
        ],
      },
    ],
  };

  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${manrope.variable} ${fraunces.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        {/* ============================================================
         *  PERFORMANCE: DNS + PRECONNECT
         * ============================================================ */}
        <link
          rel="preconnect"
          href="https://i.ibb.co.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://i.ibb.co.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://www.facebook.com" />
        <link rel="dns-prefetch" href="https://api.resend.com" />

        {/* ============================================================
         *  SECURITY HEADERS (defense in depth — server also sends these)
         * ============================================================ */}
        <meta name="referrer" content="origin-when-cross-origin" />
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        <meta
          httpEquiv="Permissions-Policy"
          content="camera=(), microphone=(), geolocation=(self), interest-cohort=()"
        />

        {/* ============================================================
         *  ADDITIONAL SEO HINTS
         * ============================================================ */}
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta
          name="apple-mobile-web-app-status-bar-style"
          content="black-translucent"
        />
        <meta name="apple-mobile-web-app-title" content={SITE_SHORT} />
        <meta name="application-name" content={SITE_SHORT} />
        <meta name="msapplication-TileColor" content="#0E7C66" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
        <meta name="theme-color" content="#0A1628" />

        {/* ============================================================
         *  GEO META
         * ============================================================ */}
        <meta name="geo.region" content="BD-22" />
        <meta name="geo.placename" content="Netrokona" />
        <meta name="geo.position" content="24.875;90.7333" />
        <meta name="ICBM" content="24.875, 90.7333" />

        {/* ============================================================
         *  JSON-LD STRUCTURED DATA
         * ============================================================ */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>

      <body
        className="
          min-h-screen flex flex-col antialiased
          bg-[var(--bg)] text-[var(--fg)]
          selection:bg-[var(--primary)] selection:text-white
          font-sans
          overflow-x-hidden
        "
      >
        {/* Skip to content — accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:px-5 focus:py-3 focus:rounded-xl focus:bg-[var(--primary)] focus:text-white focus:font-bold focus:shadow-2xl"
        >
          Skip to main content
        </a>

        <ThemeProvider>
          {/* ============================================================
           *  GLOBAL LOADERS & PROVIDERS
           * ============================================================ */}
          <TopLoader />
          <ScrollProgress />
          <CommandPaletteProvider />

          {/* ============================================================
           *  MAIN CONTENT WRAPPER
           * ============================================================ */}
          <SiteChrome>
            <main id="main-content" className="flex-1">
              {children}
            </main>
          </SiteChrome>

          {/* ============================================================
           *  BACK TO TOP
           * ============================================================ */}
          <BackToTop />

          {/* ============================================================
           *  TOAST SYSTEM
           * ============================================================ */}
          <Toaster
            richColors
            position="top-right"
            expand={false}
            closeButton
            offset="1.25rem"
            gap={10}
            visibleToasts={3}
            duration={4000}
            theme="system"
            toastOptions={{
              className:
                "glass-panel text-[var(--fg)] font-sans font-medium text-sm border border-[var(--border)] shadow-2xl shadow-black/10 rounded-xl ring-1 ring-inset ring-white/[0.04] backdrop-blur-2xl",
              classNames: {
                toast:
                  "group toast !bg-[var(--card)]/85 !backdrop-blur-2xl !border-[var(--border)] !text-[var(--fg)] !shadow-2xl !rounded-xl",
                title:
                  "!font-display !font-bold !text-[var(--fg)] !tracking-tight",
                description:
                  "!text-[var(--fg-muted)] !text-xs !font-medium !leading-relaxed",
                actionButton:
                  "!bg-[var(--primary)] !text-white !font-bold !rounded-lg !shadow-lg",
                cancelButton:
                  "!bg-[var(--bg-soft)] !text-[var(--fg-muted)] !rounded-lg",
                closeButton:
                  "!bg-[var(--card)] !border-[var(--border)] !text-[var(--fg-muted)] hover:!text-[var(--fg)] !rounded-lg",
                success: "!border-emerald-500/30 !bg-emerald-500/[0.06]",
                error: "!border-rose-500/30 !bg-rose-500/[0.06]",
                warning: "!border-amber-500/30 !bg-amber-500/[0.06]",
                info: "!border-blue-500/30 !bg-blue-500/[0.06]",
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}