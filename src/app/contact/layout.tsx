import type { Metadata } from "next";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const PAGE = {
  title: "Contact Us",
  description: "Contact Netrokona Collectorate School (EIIN 138346): Old Collectorate Premises, Moktarpur, Netrokona Sadar (Ward 07), phone +880 1793-716822, email netrakonacollectorate2016@gmail.com.",
  path: "/contact",
};

export const metadata: Metadata = pageMetadata({
  ...PAGE,
  keywords: ["contact Netrokona Collectorate School", "school phone number Netrokona"],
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
