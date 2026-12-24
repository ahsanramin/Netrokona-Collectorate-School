import type { Metadata } from "next";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const PAGE = {
  title: "Our Teachers",
  description: "Meet the 19 dedicated teachers of Netrokona Collectorate School (EIIN 138346) \u2014 faculty profiles for the secondary school run by the Netrokona District Administration.",
  path: "/teachers",
};

export const metadata: Metadata = pageMetadata({
  ...PAGE,
  keywords: ["Netrokona Collectorate School teachers", "faculty EIIN 138346"],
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
