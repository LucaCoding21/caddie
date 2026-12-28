"use client";

import Image from "next/image";
import { useRef, type ComponentType } from "react";
import { useBuild } from "@/components/v2/build";
import { useLightUp } from "@/components/v2/buy-box/motion";
import { ReserveButton } from "@/components/v2/parts";

/* What the $1 buys, in plain words. The page shows `WhatHappens`; the other is kept. */

const TITLE = "What $1 gets you";
const BUTTON = "h-14 w-full text-lg sm:w-auto sm:px-10";

/** 1. Three sentences, said straight, that darken as you read down. The first one names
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

/** 2. One big photo, and what happens when. The photo drifts in its frame as the page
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
  { name: "Plain words", Layout: PlainWords },
  { name: "What happens", Layout: WhatHappens },
];
