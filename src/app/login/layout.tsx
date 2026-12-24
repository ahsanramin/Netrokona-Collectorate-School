import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Sign In",
  description: "Sign In to Netrokona Collectorate School (EIIN 138346) online services.",
  path: "/login",
  index: false,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
