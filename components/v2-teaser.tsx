"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { dollars, V2_PREORDER } from "@/lib/v2";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * The homepage's way in to the V2 page: the tool comes up over the bottom edge as you
 * scroll. The button is black, so the blue one stays with the tool that ships today.
 */
export default function V2Teaser() {
  const root = useRef<HTMLElement>(null);
  const tool = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(tool.current, { yPercent: 75, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center 52%", scrub: 0.4 } });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-teaser aria-labelledby="v2-teaser" className="relative z-20 -mt-px w-full">
      <div className="relative flex h-[31rem] flex-col items-center overflow-hidden bg-[radial-gradient(90%_90%_at_50%_100%,#c9d3e6_0%,#e3e8f1_50%,#edf0f5_100%)] px-5 pt-12 text-center text-black lg:pt-16 lg:h-[35rem]">
        <h2 id="v2-teaser" className="font-brand text-[clamp(2.25rem,11vw,3.5rem)] font-bold leading-none tracking-normal lg:text-[4.5rem]">
          Meet V2.
        </h2>
        <p className="mt-5 max-w-[20rem] lg:mt-6 text-balance font-inter text-lg leading-[1.45] text-zinc-600 lg:max-w-none">
          A slimmer Caddie Companion you&apos;ll barely notice in your pocket.
        </p>
        <div className="mt-8 flex flex-col gap-3 lg:mt-10 font-inter text-base sm:flex-row sm:gap-4">
          <Link href="/v2" className="inline-flex min-h-12 items-center justify-center rounded-md bg-black px-7 font-semibold text-white transition-colors hover:bg-zinc-800">
            Learn more
          </Link>
          <Link href="/v2" className="inline-flex min-h-12 items-center justify-center rounded-md border border-black/25 px-7 font-medium text-black transition-colors hover:border-black">
            Pre-order for {dollars(V2_PREORDER.priceCents)}
          </Link>
        </div>
        <div className="pointer-events-none absolute left-1/2 top-[max(77%,calc(100%-27vw))] w-[112%] max-w-[60rem] -translate-x-1/2 lg:top-[62%] lg:w-[84%] lg:max-w-[78rem]">
          <div ref={tool}>
            <Image src="/v2/tool-top.webp" alt="Caddie Companion V2 from above, its name engraved along the top" width={2026} height={514} sizes="(min-width: 64rem) 84vw, 112vw" className="h-auto w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
