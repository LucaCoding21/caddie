"use client";

import Image from "next/image";
import { useRef } from "react";
import { useBuild } from "@/components/v2/build";
import { Compare } from "@/components/v2/buy-box/compare";
import { FromAbove, TwoByFour } from "@/components/v2/buy-box/eight";
import { useScrollMotion } from "@/components/v2/buy-box/motion";
import { HowPreorder } from "@/components/v2/buy-box/preorder";
import Stage from "@/components/v2/buy-box/stage";
import { NotifyMe } from "@/components/v2/notify";
import { EngravingField, PreorderBar, PreorderButton, Quantity, Saving, SpotsLeft, Swatches, V2Faq, WhichOne } from "@/components/v2/parts";
import V2Shell from "@/components/v2/shell";
import { dollars, V2_PREORDER, type ActionId } from "@/lib/v2";

/** The V2 page. `draft` adds the links between drafts at the bottom, `left` is what remains of
    the first batch. */
export default function BuyBox({ draft = false, left = null }: { draft?: boolean; left?: number | null }) {
  return (
    <V2Shell draft={draft ? "buy-box" : undefined} left={left}>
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
  const orderAt = useRef<HTMLElement>(null);
  const grass = useRef<HTMLElement>(null);
  const faq = useRef<HTMLElement>(null);

  useScrollMotion(places);
  useScrollMotion(list);
  useScrollMotion(grass);
  useScrollMotion(orderAt);
  useScrollMotion(faq);

  const open = (a: ActionId) => {
    setAction(a);
    stage.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  return (
    <>
      {/* Fills the first screen, so the map below never peeks in. On a wide screen the picture and
          the title start on the same line, a little lower on a tall screen, and the picture stays
          put while the order scrolls by. */}
      <section className="mx-auto grid min-h-svh max-w-[1440px] max-sm:content-start grid-cols-[minmax(0,1fr)] gap-x-14 px-5 pt-20 min-[40rem]:min-h-0 min-[40rem]:px-10 min-[40rem]:pt-24 sm:min-h-svh sm:grid-cols-[minmax(0,1.6fr)_minmax(21rem,1fr)] sm:grid-rows-[auto_auto_1fr] sm:px-8 sm:pb-8 sm:pt-[max(5.5rem,calc(50vh-23rem))]">
        <div className="pb-6 sm:col-start-2 sm:row-start-1 sm:pb-0">
          <h1 className="font-brand text-[1.8rem] min-[40rem]:text-[2.25rem] font-semibold leading-[1.05] tracking-tight text-black sm:text-[clamp(1.9rem,2.7vw,2.75rem)]">
            Caddie Companion V2
          </h1>
          <p className="mt-2.5 text-balance font-inter text-[17px] min-[40rem]:whitespace-nowrap min-[40rem]:text-[min(17px,calc(2.5vw-2.2px))] sm:whitespace-normal sm:text-[17px] leading-normal text-zinc-600 sm:mt-2.5">
            We made the original slimmer, so you can forget it&apos;s in your pocket until you need it.
          </p>
        </div>

        <div ref={stage} className="sm:sticky sm:top-22 sm:col-start-1 sm:row-span-3 sm:row-start-1 sm:self-start">
          <Stage />
        </div>

        {/* Everything down to the button has to fit a laptop screen, whichever pack is picked. */}
        <div className="@container pt-8 sm:col-start-2 sm:row-start-2 sm:pt-5 sm:[@media(max-height:42rem)]:pt-3">
          <p className="mb-4 flex items-baseline gap-2.5 font-inter sm:mb-3.5">
            <span className="text-2xl font-semibold tabular-nums text-black">{dollars(V2_PREORDER.priceCents)}</span>
            <s className="text-[17px] tabular-nums text-zinc-500">
              <span className="sr-only">Was </span>{dollars(V2_PREORDER.msrpCents)}
            </s>
            <span className="text-[17px] font-medium text-[#1b7a3d]">{Math.floor((1 - V2_PREORDER.priceCents / V2_PREORDER.msrpCents) * 100)}% off</span>
          </p>
          <Quantity />
          <WhichOne className="mt-4 sm:mt-2.5" />
          <div className="mt-5 grid grid-cols-2 @min-[27.5rem]:grid-cols-[auto_auto_minmax(0,1fr)] @min-[27.5rem]:gap-x-6 sm:mt-4">
            <Swatches part="flag" small />
            <Swatches part="panel" small />
            <EngravingField className="col-span-2 mt-4 sm:mt-2.5 @min-[27.5rem]:col-span-1 @min-[27.5rem]:mt-0" />
          </div>

          <SpotsLeft countDown className="mt-5 sm:mt-4 sm:[@media(max-height:42rem)]:mt-2.5" />
          <PreorderButton innerRef={cta} className="mt-3 h-14 w-full text-lg sm:[@media(max-height:42rem)]:mt-2" />
          <Saving className="mt-3.5" />
          {/* When it comes, then what if you change your mind. */}
          <div className="mt-3.5 flex flex-col gap-x-4 gap-y-1.5 rounded-lg bg-zinc-100 px-3.5 py-3 font-inter text-[15px] leading-snug text-black min-[26rem]:flex-row min-[26rem]:justify-between min-[26rem]:text-sm">
            <span>Expected to ship in {V2_PREORDER.ships}</span>
            <a href="#preorder" className="underline decoration-zinc-400 underline-offset-4 hover:decoration-black">Full refund until it ships</a>
          </div>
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

      {/* The pre-order. It overlaps the turf, so grass shows behind its rounded corners. The clip
          keeps its shadow to the top edge. */}
      <section ref={orderAt} data-cover className="relative z-10 -mt-8 bg-white shadow-[0_-4px_24px_rgba(0,0,0,.06)] [clip-path:inset(-48px_0_0_0)]">
        <div className="mx-auto max-w-[1480px] px-4 pb-14 pt-20 min-[40rem]:px-10 min-[40rem]:pt-28 sm:px-5 sm:pb-28 sm:pt-48">
          <HowPreorder button={ticket} />
        </div>
      </section>

      <section ref={faq} className="mx-auto max-w-[1480px] px-4 pb-24 pt-20 min-[40rem]:px-10 sm:grid sm:grid-cols-[1fr_1.9fr] sm:grid-rows-[auto_1fr] sm:gap-16 sm:px-5 sm:pb-40 sm:pt-28">
        <h2 className="font-brand text-[1.625rem] font-semibold leading-[1.1] tracking-tight text-black sm:text-[2.25rem]">Questions</h2>
        <div data-rise className="sm:col-start-2 sm:row-span-2 sm:row-start-1">
          <V2Faq className="ease-details mt-8 sm:mt-0" />
        </div>
        <NotifyMe className="mt-14 sm:mt-0 sm:max-w-[25rem] sm:self-end" />
      </section>
      <PreorderBar after={cta} also={ticket} />
    </>
  );
}
