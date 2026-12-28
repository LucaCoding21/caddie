"use client";

import Image from "next/image";
import { useRef } from "react";
import { useBuild } from "@/components/v2/build";
import { Compare } from "@/components/v2/buy-box/compare";
import { WhyDollar } from "@/components/v2/buy-box/dollar";
import { FromAbove, TwoByFour } from "@/components/v2/buy-box/eight";
import { useScrollMotion } from "@/components/v2/buy-box/motion";
import Stage from "@/components/v2/buy-box/stage";
import { NotifyMe } from "@/components/v2/notify";
import { EngravingField, ReserveBar, ReserveButton, Swatches, V2Faq } from "@/components/v2/parts";
import V2Shell from "@/components/v2/shell";
import { type ActionId } from "@/lib/v2";

/** What sits under the button: what the $1 does, then what if you change your mind. */
const PROMISES = ["Saves your spot and the launch price", "Get your $1 back any time before you order"];

/** The V2 page. `draft` adds the links between drafts at the bottom. */
export default function BuyBox({ draft = false }: { draft?: boolean }) {
  return (
    <V2Shell draft={draft ? "buy-box" : undefined}>
      <Page />
    </V2Shell>
  );
}

function Page() {
  const cta = useRef<HTMLButtonElement>(null);
  const ticket = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const places = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const { setAction } = useBuild();
  const dollarAt = useRef<HTMLElement>(null);
  const grass = useRef<HTMLElement>(null);
  const faq = useRef<HTMLElement>(null);

  useScrollMotion(places);
  useScrollMotion(list);
  useScrollMotion(grass);
  useScrollMotion(dollarAt);
  useScrollMotion(faq);

  const open = (a: ActionId) => {
    setAction(a);
    stage.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  return (
    <>
      {/* Fills the first screen, so the map below never peeks in. On a wide screen the words
          sit centred beside the picture, and both between the menu and the fold. */}
      <section className="mx-auto grid min-h-svh max-w-[1440px] max-sm:content-start grid-cols-[minmax(0,1fr)] gap-x-14 px-5 pt-20 min-[40rem]:min-h-0 min-[40rem]:px-10 min-[40rem]:pt-24 sm:min-h-svh sm:grid-cols-[minmax(0,1.6fr)_minmax(21rem,1fr)] sm:grid-rows-[1fr_auto_auto_1fr] sm:px-8 sm:pb-8 sm:pt-24">
        <div className="pb-6 sm:col-start-2 sm:row-start-2 sm:pb-0">
          <h1 className="font-brand text-[1.8rem] min-[40rem]:text-[2.25rem] font-semibold leading-[1.05] tracking-tight text-black sm:text-[clamp(1.9rem,2.7vw,2.75rem)]">
            Caddie Companion V2
          </h1>
          <p className="mt-2.5 text-balance font-inter text-[17px] min-[40rem]:whitespace-nowrap min-[40rem]:text-[min(17px,calc(2.5vw-2.2px))] sm:whitespace-normal sm:text-[17px] leading-normal text-zinc-600 sm:mt-3">
            We made the original slimmer, so you can forget it&apos;s in your pocket until you need it.
          </p>
        </div>

        <div ref={stage} className="sm:col-start-1 sm:row-span-4 sm:row-start-1 sm:self-center">
          <Stage />
        </div>

        <div className="pt-8 sm:col-start-2 sm:row-start-3 sm:pt-11">
          <div className="grid grid-cols-2 gap-y-4 sm:flex sm:flex-wrap sm:gap-x-14">
            <Swatches part="flag" small />
            <Swatches part="panel" small />
          </div>
          <EngravingField className="mt-5 min-[40rem]:mt-7 sm:mt-5" />

          <ReserveButton innerRef={cta} className="mt-8 h-14 w-full text-lg" />
          <ul className="mt-6 grid gap-2.5 font-inter sm:mt-5 text-[15px] leading-snug text-zinc-600">
            {PROMISES.map((t) => (
              <li key={t} className="flex gap-2.5">
                <svg viewBox="0 0 16 16" aria-hidden className="mt-[3px] h-4 w-4 shrink-0 fill-none stroke-zinc-500 stroke-[1.5] [stroke-linecap:round] [stroke-linejoin:round]"><path d="M3 8.5 6.5 12 13 4.5" /></svg>
                <span className="text-balance">{t}</span>
              </li>
            ))}
          </ul>
          <a
            href="#reserve"
            onClick={(e) => {
              e.preventDefault();
              const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
              document.getElementById("reserve")?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
            }}
            className="mt-2 inline-flex min-h-11 touch-manipulation items-center font-inter text-[15px] font-medium text-black underline decoration-zinc-400 underline-offset-4 transition-colors hover:decoration-black"
          >
            Why $1?
          </a>
        </div>
      </section>

      {/* Where on the course each tool comes out. */}
      <div ref={places} id="in-action">
        <FromAbove open={open} />
      </div>

      {/* The eight tools themselves. */}
      <div ref={list}>
        <TwoByFour open={open} />
      </div>

      {/* Size, honestly. The turf drifts slower than the page; see .drift in globals.css. */}
      <section ref={grass} data-open className="drift-view relative mt-28 overflow-clip bg-[#35511f] sm:mt-44">
        <div data-under className="relative px-4 pb-20 pt-16 min-[40rem]:px-10 min-[40rem]:pt-20 sm:px-8 sm:pb-32 sm:pt-28">
          <div aria-hidden className="drift absolute inset-x-0 -inset-y-[20%]">
            {/* A phone only ever shows a strip of the photo, so it gets just that strip, at a quarter of the weight. */}
            <Image src="/v2/photo-grass-phone.webp" alt="" fill sizes="130vw" quality={65} className="object-cover min-[40rem]:hidden" />
            <Image src="/v2/photo-grass.webp" alt="" fill sizes="(min-width: 1024px) 130vw, 300vw" className="object-cover max-[40rem]:hidden" />
          </div>
          <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-xl bg-white">
            <Compare />
          </div>
        </div>
      </section>

      {/* The $1. It overlaps the turf, so grass shows behind its rounded corners. The clip
          keeps its shadow to the top edge. */}
      <section ref={dollarAt} data-cover className="relative z-10 -mt-8 bg-white shadow-[0_-4px_24px_rgba(0,0,0,.06)] [clip-path:inset(-48px_0_0_0)]">
        <div className="mx-auto max-w-[1480px] px-4 pb-14 pt-20 min-[40rem]:px-10 min-[40rem]:pt-28 sm:px-5 sm:pb-28 sm:pt-48">
          <WhyDollar button={ticket} />
        </div>
      </section>

      <section ref={faq} className="mx-auto max-w-[1480px] px-4 pb-24 pt-20 min-[40rem]:px-10 sm:grid sm:grid-cols-[1fr_1.9fr] sm:grid-rows-[auto_1fr] sm:gap-16 sm:px-5 sm:pb-40 sm:pt-28">
        <h2 className="font-brand text-[1.625rem] font-semibold leading-[1.1] tracking-tight text-black sm:text-[2.25rem]">Questions</h2>
        <div data-rise className="sm:col-start-2 sm:row-span-2 sm:row-start-1">
          <V2Faq className="ease-details mt-8 sm:mt-0" />
        </div>
        <NotifyMe className="mt-14 sm:mt-0 sm:max-w-[25rem] sm:self-end" />
      </section>
      <ReserveBar after={cta} also={ticket} />
    </>
  );
}
