import type { Metadata } from "next";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const PAGE = {
  title: "Notice Board",
  description: "Official notices and announcements from Netrokona Collectorate School (EIIN 138346), Netrokona \u2014 admission notices, exam routines, holidays and school updates.",
  path: "/notices",
};

export const metadata: Metadata = pageMetadata({
  ...PAGE,
  keywords: ["Netrokona Collectorate School notice", "school notice Netrokona"],
});

const jsonLd = pageJsonLd(PAGE);

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
