import type { Metadata } from "next";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const PAGE = {
  title: "Admission 2027",
  description: "Apply online for admission to Netrokona Collectorate School (EIIN 138346), Netrokona Sadar \u2014 secondary section, Class VI to Class X. See required documents and submit the admission application form online.",
  path: "/admission",
};

export const metadata: Metadata = pageMetadata({
  ...PAGE,
  keywords: ["Netrokona Collectorate School admission", "school admission Netrokona 2027", "class 6 admission Netrokona", "EIIN 138346 admission"],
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
