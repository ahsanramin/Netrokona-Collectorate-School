import type { Metadata } from "next";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const PAGE = {
  title: "Blog",
  description: "News, stories and articles from Netrokona Collectorate School (EIIN 138346) \u2014 student achievements, campus life and updates from Netrokona Sadar.",
  path: "/blog",
};

export const metadata: Metadata = pageMetadata({
  ...PAGE,
  keywords: ["Netrokona Collectorate School blog", "school news Netrokona"],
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
