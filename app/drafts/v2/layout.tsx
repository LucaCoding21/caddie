import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Caddie Companion V2 drafts",
  robots: { index: false, follow: false },
};

/** Local only. The old drafts still talk about the $1 reservation, but share the real page's
    pre-order button, so nobody outside should be able to press it here. */
export default function DraftsLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
