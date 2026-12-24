import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Create Account",
  description: "Create Account to Netrokona Collectorate School (EIIN 138346) online services.",
  path: "/register",
  index: false,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
