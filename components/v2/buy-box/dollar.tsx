"use client";

import Image from "next/image";
import { useRef, type ComponentType, type RefObject } from "react";
import { useBuild } from "@/components/v2/build";
import { useLightUp } from "@/components/v2/buy-box/motion";
import { FlagShape, hexOf, ReserveButton } from "@/components/v2/parts";

/* What the $1 buys, in plain words. The page shows `WhyDollar`; the other two are kept. */

/** What the $1 gets you. Nothing here goes further than what the client's own page promises. */
const GETS = [
  { what: "First to hear", how: "We'll email you before anyone else." },
  { what: "The launch price", how: "Saved for you when you're ready to order." },
  { what: "Fully refundable", how: "Get your $1 back any time before you order." },
];

/** Reserving, and what it gets you, on a ticket for the V2 they put together at the top of the
    page. Below the `sm` divider the ticket lies over the foot of the photo. */
export function WhyDollar({ button }: { button?: RefObject<HTMLButtonElement | null> }) {
  const { flag, panel, engraving } = useBuild();
  const name = engraving.trim();
  return (
    <div className="grid sm:grid-cols-[1.15fr_1fr] sm:gap-x-20">
      <div id="reserve" data-rise className="max-w-[34rem] scroll-mt-10 sm:scroll-mt-32 sm:col-start-2 sm:max-w-[30rem] sm:self-end">
        <h2 className="font-brand text-[1.625rem] font-semibold leading-[1.1] tracking-tight text-black sm:text-[2.25rem]">Reserve your spot</h2>
        <p className="mt-4 text-pretty font-inter text-[17px] leading-relaxed text-zinc-600 sm:mt-5">
          It&apos;s just $1 to save your spot for the V2 you picked. We&apos;ll email you when it&apos;s ready to order.
        </p>
      </div>
      <div data-rise className="drift-view relative -mx-4 mt-8 aspect-[6/5] overflow-clip min-[40rem]:mx-0 min-[40rem]:aspect-[3/2] min-[40rem]:rounded-md sm:col-start-1 sm:row-span-2 sm:row-start-1 sm:mt-0 sm:aspect-auto">
        <div className="drift absolute inset-x-0 -inset-y-[20%]">
          <Image src="/v2/photo-flatlay.webp" alt="V2 beside a golf glove, a ball, two tees and a scorecard pencil" fill sizes="(min-width: 1024px) 62vw, 115vw" className="object-cover" />
        </div>
      </div>
      <div data-rise className="relative -mt-28 font-inter min-[40rem]:mx-auto min-[40rem]:-mt-36 min-[40rem]:w-[28rem] sm:col-start-2 sm:mx-0 sm:mt-8 sm:w-auto sm:max-w-[30rem]">
        {/* The shadow follows the notches, which a box shadow wouldn't. */}
        <div className="[filter:drop-shadow(0_1px_1px_rgba(17,17,17,.12))_drop-shadow(0_10px_24px_rgba(17,17,17,.1))]">
          <div className="flex items-center gap-4 rounded-t-xl bg-white px-5 pb-5 pt-5 [mask:radial-gradient(circle_9px_at_0_100%,transparent_98%,black)_left/51%_100%_no-repeat,radial-gradient(circle_9px_at_100%_100%,transparent_98%,black)_right/51%_100%_no-repeat] sm:px-7 sm:pt-6">
            <span aria-hidden className="grid h-10 w-[4.75rem] shrink-0 place-items-center rounded-md transition-colors" style={{ backgroundColor: hexOf(panel) }}>
              <FlagShape color={hexOf(flag)} className={`h-[1.15rem] w-[3.25rem] ${flag === panel ? "opacity-70 brightness-150" : ""}`} />
            </span>
            <span className="min-w-0 leading-snug">
              <span className="block text-[17px] font-medium text-black">Your V2</span>
              <span className="block text-[15px] text-zinc-600">
                {flag} flag, {panel.toLowerCase()} panels{name && <>, “{name}”</>}
              </span>
            </span>
          </div>
          <div className="-mt-px rounded-b-xl bg-white px-5 pb-5 [mask:radial-gradient(circle_9px_at_0_0,transparent_98%,black)_left/51%_100%_no-repeat,radial-gradient(circle_9px_at_100%_0,transparent_98%,black)_right/51%_100%_no-repeat] sm:px-7 sm:pb-7">
            <div aria-hidden className="border-t border-dashed border-zinc-300" />
            <ul className="grid gap-4 py-6">
              {GETS.map((g) => (
                <li key={g.what} className="flex gap-3">
                  <svg viewBox="0 0 16 16" aria-hidden className="mt-1 h-4 w-4 shrink-0 fill-none stroke-black stroke-[1.75] [stroke-linecap:round] [stroke-linejoin:round]"><path d="M3 8.5 6.5 12 13 4.5" /></svg>
                  <span>
                    <span className="block text-base font-medium leading-snug text-black sm:text-[17px]">{g.what}</span>
                    <span className="mt-0.5 block text-pretty text-[15px] leading-snug text-zinc-600">{g.how}</span>
                  </span>
                </li>
              ))}
            </ul>
            <ReserveButton innerRef={button} className="h-14 w-full text-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

const TITLE = "What $1 gets you";
const BUTTON = "h-14 w-full text-lg sm:w-auto sm:px-10";

/** Kept. Three sentences, said straight, that darken as you read down. The first one names
    the V2 they put together at the top of the page. */
function PlainWords() {
  const { flag, panel, engraving } = useBuild();
  const name = engraving.trim();
  const says = [
    `Pay $1 and we'll hold your V2: ${flag.toLowerCase()} flag, ${panel.toLowerCase()} panels${name ? `, “${name}” engraved` : ""}.`,
    "When it's ready, we'll email you the final price and ship date.",
    "Buy it, or get your dollar back. Up to you.",
  ];
  const text = useRef<HTMLDivElement>(null);
  useLightUp(text, says[0]);
  return (
    <div className="grid gap-5 sm:grid-cols-[1fr_2.6fr] sm:gap-12">
      <h2 className="font-inter text-lg font-medium text-black sm:pt-2 sm:text-xl">{TITLE}</h2>
      <div>
        <div ref={text} className="max-w-[56rem] font-brand text-[1.625rem] font-semibold leading-[1.28] tracking-tight text-black sm:text-[2.5rem] sm:leading-[1.25]">
          {says.map((s, i) => (
            <p key={i} className="mt-5 first:mt-0 sm:mt-8">
              {s.split(" ").map((w, n) => (
                <span key={n}>
                  <span data-word>{w}</span>{" "}
                </span>
              ))}
            </p>
          ))}
        </div>
        <ReserveButton className={`mt-9 sm:mt-14 ${BUTTON}`} />
      </div>
    </div>
  );
}

const WHEN = [
  { when: "Today", what: "Pay $1 and we'll hold a V2 in the colors you picked." },
  { when: "When it's ready", what: "We'll email you the final price and ship date." },
  { when: "After that", what: "Buy it, or get your dollar back. Up to you." },
];

/** Kept. One big photo, and what happens when. The photo drifts in its frame as the page
    scrolls; see .drift in globals.css. */
export function WhatHappens() {
  return (
    // On phones the title sits above the photo; on a wide screen it heads the column beside it.
    <div className="grid gap-y-7 min-[40rem]:grid-cols-2 min-[40rem]:gap-x-10 min-[40rem]:gap-y-0 sm:grid-cols-[1.15fr_1fr] sm:gap-x-20">
      <h2 data-rise className="font-brand text-[1.625rem] font-semibold leading-[1.1] tracking-tight text-black min-[40rem]:col-start-2 min-[40rem]:self-end sm:text-[2.25rem]">{TITLE}</h2>
      <div data-rise className="drift-view relative aspect-[5/4] overflow-clip rounded-md min-[40rem]:col-start-1 min-[40rem]:row-span-2 min-[40rem]:row-start-1 min-[40rem]:aspect-[4/5] min-[40rem]:self-center sm:aspect-[1/1] sm:max-h-[42rem] sm:w-full">
        <div className="drift absolute inset-x-0 -inset-y-[20%]">
          <Image src="/v2/photo-flatlay.webp" alt="V2 beside a golf glove, a ball, two tees and a scorecard pencil" fill sizes="(min-width: 1024px) 62vw, 115vw" className="object-cover" />
        </div>
      </div>
      <div className="min-[40rem]:col-start-2 sm:max-w-[34rem]">
        <dl data-rise-group className="-mt-3 min-[40rem]:mt-4 font-inter text-base leading-snug sm:mt-7 sm:text-[17px] sm:leading-snug">
          {WHEN.map((r) => (
            <div key={r.when} className="grid grid-cols-[7.5rem_1fr] gap-4 min-[40rem]:grid-cols-1 min-[40rem]:gap-1 border-b border-zinc-200 py-4 last:border-b-0 sm:grid-cols-[9rem_1fr] sm:gap-6 sm:py-5">
              <dt className="font-medium text-black">{r.when}</dt>
              <dd className="text-pretty text-zinc-600">{r.what}</dd>
            </div>
          ))}
        </dl>
        <ReserveButton className="mt-4 h-14 w-full text-lg sm:mt-5" />
      </div>
    </div>
  );
}

export const DOLLAR_DRAFTS: { name: string; Layout: ComponentType }[] = [
  { name: "Why $1", Layout: WhyDollar },
  { name: "Plain words", Layout: PlainWords },
  { name: "What happens", Layout: WhatHappens },
];
