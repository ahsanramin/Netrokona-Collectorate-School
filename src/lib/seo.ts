/* Per-page SEO helpers.
 *
 * Every public route is a client component, so it cannot export `metadata`.
 * Each route segment therefore gets a small server `layout.tsx` that exports
 * metadata built here — giving every page its own title, description,
 * canonical URL and Open Graph tags instead of inheriting the homepage's
 * (which told Google every subpage was a duplicate of "/").
 */

import type { Metadata } from "next";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://netrokona-collectorate-school.vercel.app";
export const SITE_NAME = "Netrokona Collectorate School";
export const SITE_EIIN = "138346";
export const SITE_LOGO = "https://i.ibb.co.com/DBVgsGm/LOGO-2.jpg";
export const SITE_OG_IMAGE =
  "https://i.ibb.co.com/DH1WDMGb/netrokona-collectorate-school-photo-1.jpg";

type PageSeo = {
  /** Page title without the site suffix (the root template adds it). */
  title: string;
  description: string;
  /** Route path, e.g. "/admission". */
  path: string;
  keywords?: string[];
  /** Set false for login/register/dashboard-style pages. */
  index?: boolean;
};

export function pageMetadata({
  title,
  description,
  path,
  keywords,
  index = true,
}: PageSeo): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical: path },
    robots: index
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      type: "website",
      locale: "en_US",
      url,
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [
        {
          url: SITE_OG_IMAGE,
          width: 1600,
          height: 1069,
          alt: `${SITE_NAME} campus, Netrokona`,
          type: "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [SITE_OG_IMAGE],
    },
  };
}

/** WebPage + BreadcrumbList JSON-LD for a public route. */
export function pageJsonLd({
  title,
  description,
  path,
}: Pick<PageSeo, "title" | "description" | "path">) {
  const url = `${SITE_URL}${path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${title} | ${SITE_NAME}`,
        description,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#organization` },
        primaryImageOfPage: SITE_OG_IMAGE,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: title, item: url },
        ],
      },
    ],
  };
}
