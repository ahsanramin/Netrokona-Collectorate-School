import type { Metadata } from "next";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const PAGE = {
  title: "Privacy Policy",
  description: "Privacy policy of the Netrokona Collectorate School website \u2014 how admission and account information is collected, used and protected.",
  path: "/privacy",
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
