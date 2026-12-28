import type { Metadata } from "next";
import BuyBox from "@/components/v2/drafts/buy-box";

export const metadata: Metadata = {
  title: "Caddie Companion V2 | Slim Golf Multi-Tool",
  description: "We made the original slimmer, so you can forget it's in your pocket. Reserve one for $1, refundable until you order.",
  alternates: { canonical: "/v2" },
  // Remove, and add /v2 to app/sitemap.ts, once the $1 reservation is live in Shopify.
  robots: { index: false, follow: true },
};

export default function Page() {
  return <BuyBox />;
}
