import type { Metadata } from "next";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const PAGE = {
  title: "Terms of Use",
  description: "Terms of use for the Netrokona Collectorate School website and its online admission and account services.",
  path: "/terms",
};

export const metadata: Metadata = pageMetadata({
  ...PAGE,
  keywords: [],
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
