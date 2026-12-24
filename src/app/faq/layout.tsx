import type { Metadata } from "next";
import { pageJsonLd, pageMetadata, SITE_URL } from "@/lib/seo";

const PAGE = {
  title: "Frequently Asked Questions",
  description: "Answers about Netrokona Collectorate School (EIIN 138346) \u2014 admission for classes 6-10, required documents, curriculum, school timings, campus and how to contact the school office in Netrokona.",
  path: "/faq",
};

export const metadata: Metadata = pageMetadata({
  ...PAGE,
  keywords: ["Netrokona Collectorate School FAQ", "admission questions Netrokona school"],
});

import { DEFAULT_FAQS } from "@/lib/faqs";

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${SITE_URL}/faq#faq`,
  mainEntity: DEFAULT_FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

const jsonLd = pageJsonLd(PAGE);

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {children}
    </>
  );
}
