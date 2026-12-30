import SiteHeader from "@/components/site-header";
import OrderBar from "@/components/order-bar";
import Hero from "@/components/hero";
import Promise from "@/components/promise";
import Anatomy from "@/components/anatomy";
import V2Teaser from "@/components/v2-teaser";
import OnCourse from "@/components/on-course";
import ExplodedView from "@/components/exploded-view";
import ClosingColours from "@/components/closing-colours";
import Faq from "@/components/faq";
import AboutCta from "@/components/about-cta";
import SiteFooter from "@/components/site-footer";
import ProductSchema from "@/components/product-schema";
import FaqSchema from "@/components/faq-schema";

export default function Home() {
  return (
    <>
      <ProductSchema includeReviews />
      <FaqSchema />
      <SiteHeader />
      <OrderBar />
      {/* Opaque layer that scrolls over the fixed footer. The bottom margin
          reserves scroll space exactly the footer's height, so the footer is
          revealed as the last section scrolls up. */}
      <div className="relative z-10 bg-background" style={{ marginBottom: "var(--footer-h)" }}>
      <main>
        {/* 1. Hero — moody product photo + one-line headline */}
        <Hero />

        {/* 2. One-line promise — names the core value */}
        <Promise />

        {/* 3. Anatomy — full fanned-open photo, tool callouts to come */}
        <Anatomy />

        {/* V2 teaser: right after the six tools, the next one with eight. Links to /v2 */}
        <V2Teaser />

        {/* 4. Exploded view — technical illustration that irises open on scroll */}
        <ExplodedView />

        {/* 5. On the course — lifestyle proof: open at the pin, stowed in a pocket */}
        <OnCourse />

        {/* 6. Colour picker — choose a finish, then buy */}
        <ClosingColours />

        {/* 7. Closing CTA — "Ready to clean up your carry?" banner */}
        <AboutCta />

        {/* 8. FAQ */}
        <Faq />
      </main>
      </div>

      {/* 8. Footer — pinned behind the content, revealed on scroll. */}
      <SiteFooter />
    </>
  );
}
