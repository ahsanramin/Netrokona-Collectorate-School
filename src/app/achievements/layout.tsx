import type { Metadata } from "next";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const PAGE = {
  title: "Achievements",
  description: "Achievements of Netrokona Collectorate School (EIIN 138346) and its students \u2014 academic results, competitions and honours since 2016.",
  path: "/achievements",
};

export const metadata: Metadata = pageMetadata({
  ...PAGE,
  keywords: ["Netrokona Collectorate School achievements"],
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
