import type { Metadata } from "next";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const PAGE = {
  title: "Gallery",
  description: "Photo gallery of Netrokona Collectorate School (EIIN 138346) \u2014 campus, classrooms, playground, events and student life in Netrokona Sadar.",
  path: "/gallery",
};

export const metadata: Metadata = pageMetadata({
  ...PAGE,
  keywords: ["Netrokona Collectorate School photos", "campus gallery Netrokona"],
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
