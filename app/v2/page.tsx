import type { Metadata } from "next";
import BuyBox from "@/components/v2/drafts/buy-box";
import { dollars, V2_PREORDER } from "@/lib/v2";
import { v2Left } from "@/lib/v2-stock";

export const metadata: Metadata = {
  title: "Caddie Companion V2 | Slim Golf Multi-Tool",
  description: `We made the original slimmer, so you can forget it's in your pocket. Pre-order for ${dollars(V2_PREORDER.priceCents)}, refundable until it ships.`,
  alternates: { canonical: "/v2" },
  // Remove, and add /v2 to app/sitemap.ts at launch.
  robots: { index: false, follow: true },
};

// The page stays static; the count of what's left is refreshed at most once a minute.
export const revalidate = 60;

export default async function Page() {
  return <BuyBox left={await v2Left()} />;
}
