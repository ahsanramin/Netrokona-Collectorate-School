import type { Metadata } from "next";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const PAGE = {
  title: "Events",
  description: "Upcoming events at Netrokona Collectorate School (EIIN 138346) \u2014 cultural programmes, sports, observances and school functions in Netrokona.",
  path: "/events",
};

export const metadata: Metadata = pageMetadata({
  ...PAGE,
  keywords: ["Netrokona Collectorate School events"],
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
