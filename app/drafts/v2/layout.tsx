import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Caddie Companion V2 drafts",
  robots: { index: false, follow: false },
};

export default function DraftsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
