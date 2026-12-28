"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * The homepage's way in to the V2 page: the tool comes up over the bottom edge as you
 * scroll. The button is white, so the blue one stays with the tool people can buy today.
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
    <section ref={root} data-teaser aria-labelledby="v2-teaser" className="relative z-20 -mt-px w-full bg-[#fafaf7] pb-20 lg:pb-28">
      <div className="relative flex h-[31rem] flex-col items-center overflow-hidden bg-[radial-gradient(90%_90%_at_50%_100%,#33405c_0%,#14171d_55%,#0c0d10_100%)] px-5 pt-12 text-center text-white lg:pt-16 lg:h-[35rem]">
        <h2 id="v2-teaser" className="font-brand text-[clamp(2.25rem,11vw,3.5rem)] font-bold leading-none tracking-normal lg:text-[4.5rem]">
          Meet V2.
        </h2>
        <p className="mt-5 max-w-[20rem] lg:mt-6 text-balance font-inter text-lg leading-[1.45] text-white/80 lg:max-w-none">
          A slimmer Caddie Companion you&apos;ll barely notice in your pocket.
        </p>
        <div className="mt-8 flex flex-col gap-3 lg:mt-10 font-inter text-base sm:flex-row sm:gap-4">
          <Link href="/v2" className="inline-flex min-h-12 items-center justify-center rounded-md bg-white px-7 font-semibold text-black transition-colors hover:bg-zinc-200">
            Reserve your spot for $1
          </Link>
          {/* Lands on the photos of each tool in use. */}
          <Link href="/v2#in-action" className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/40 px-7 font-medium text-white transition-colors hover:border-white hover:bg-white/10">
            See it in action
          </Link>
        </div>
        <div className="pointer-events-none absolute left-1/2 top-[77%] w-[112%] max-w-[60rem] -translate-x-1/2 lg:top-[62%] lg:w-[84%] lg:max-w-[78rem]">
          <div ref={tool}>
            <Image src="/v2/tool-top.webp" alt="Caddie Companion V2 from above, its name engraved along the top" width={2026} height={514} sizes="(min-width: 64rem) 84vw, 112vw" className="h-auto w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
