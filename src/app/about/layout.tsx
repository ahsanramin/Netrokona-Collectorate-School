import type { Metadata } from "next";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const PAGE = {
  title: "About the School",
  description: "About Netrokona Collectorate School (EIIN 138346) \u2014 established in 2016 on the historic old Collectorate grounds in Netrokona Sadar, the only secondary school run by the Netrokona District Administration, serving classes 6-10 with 600+ students and 19 teachers.",
  path: "/about",
};

export const metadata: Metadata = pageMetadata({
  ...PAGE,
  keywords: ["about Netrokona Collectorate School", "Netrakona Collectorate School history", "EIIN 138346"],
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
