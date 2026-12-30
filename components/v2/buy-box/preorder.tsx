"use client";

import Image from "next/image";
import type { RefObject } from "react";
import { useBuild } from "@/components/v2/build";
import { PreorderButton, Saving, SpotsLeft, UnitChip } from "@/components/v2/parts";
import { dollars, V2_EACH, V2_PREORDER } from "@/lib/v2";

/** What a pre-order means, in plain words. Nothing here should promise more than we do. */
const MEANS = [
  { what: `Expected to ship in ${V2_PREORDER.ships}`, how: "If that changes, we'll email you." },
  { what: "Fully refundable", how: "Get all your money back any time before it ships." },
];

/** How pre-ordering works, on a ticket for what they put together at the top of the page.
    Below the `sm` divider the ticket lies over the foot of the photo. */
export function HowPreorder({ button }: { button?: RefObject<HTMLButtonElement | null> }) {
  const { units, qty, extra, spares, spareCost, total } = useBuild();
  const four = qty === V2_PREORDER.pack;
  const price = { what: `${dollars(V2_EACH[qty])}${qty > 1 ? " each" : ""}, not ${dollars(V2_PREORDER.msrpCents)}`, how: "You pay the pre-order price today, and nothing more later." };
  return (
    <div className="grid sm:grid-cols-[1.15fr_1fr] sm:gap-x-20">
      <div id="preorder" data-rise className="max-w-[34rem] scroll-mt-10 sm:scroll-mt-32 sm:col-start-2 sm:max-w-[30rem] sm:self-end">
        <h2 className="font-brand text-[1.625rem] font-semibold leading-[1.1] tracking-tight text-black sm:text-[2.25rem]">Pre-order yours</h2>
        <p className="mt-4 text-pretty font-inter text-[17px] leading-relaxed text-zinc-600 sm:mt-5">
          Order now and yours comes from the first batch.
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
          <div className="rounded-t-xl bg-white px-5 pb-5 pt-5 [mask:radial-gradient(circle_9px_at_0_100%,transparent_98%,black)_left/51%_100%_no-repeat,radial-gradient(circle_9px_at_100%_100%,transparent_98%,black)_right/51%_100%_no-repeat] sm:px-7 sm:pt-6">
            {/* The pictures say the colors. Only a name is worth spelling out. */}
            <ul className={qty === 1 ? "grid" : "grid grid-cols-2 gap-x-5 gap-y-4"}>
              {units.map((u, i) => {
                const name = u.engraving.trim();
                return (
                  <li key={i} className={qty === 1 ? "flex items-center gap-4" : "grid content-start justify-items-center gap-1.5"}>
                    <UnitChip panel={u.panel} flag={u.flag} className={qty === 1 ? "w-28" : "w-full max-w-36"} />
                    <span className="min-w-0 leading-snug">
                      {qty === 1 && <span className="block text-[17px] font-medium text-black">Your V2</span>}
                      <span className="sr-only">{u.flag} flag, {u.panel.toLowerCase()} panels</span>
                      {name && <span className="block text-[15px] text-zinc-600">“{name}”</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
            {(four || extra + spares > 0) && (
              <div className="mt-5 -mb-3 grid gap-1 text-[15px] text-zinc-600">
                {extra > 0 && <p className="flex justify-between gap-4">Engraving <span className="tabular-nums">{dollars(extra)}</span></p>}
                {(four || spares > 0) && (
                  <p className="flex justify-between gap-4">
                    {four ? "Four spare brush heads" : spares === 1 ? "Spare brush head" : `${spares} spare brush heads`} <span className="tabular-nums">{four ? "Free" : dollars(spareCost)}</span>
                  </p>
                )}
              </div>
            )}
            <p className="mt-5 flex items-baseline justify-between gap-4 text-[17px] font-medium text-black">
              <span>{qty === 1 ? "Subtotal" : "Total"}</span>
              <span>
                {qty > 1 && <span className="mr-2 text-[15px] font-normal text-zinc-600">Free shipping</span>}
                <span className="tabular-nums">{dollars(total)}</span>
              </span>
            </p>
          </div>
          <div className="-mt-px rounded-b-xl bg-white px-5 pb-5 [mask:radial-gradient(circle_9px_at_0_0,transparent_98%,black)_left/51%_100%_no-repeat,radial-gradient(circle_9px_at_100%_0,transparent_98%,black)_right/51%_100%_no-repeat] sm:px-7 sm:pb-7">
            <div aria-hidden className="border-t border-dashed border-zinc-300" />
            <ul className="grid gap-4 py-6">
              {[...MEANS, price].map((g) => (
                <li key={g.how} className="flex gap-3">
                  <svg viewBox="0 0 16 16" aria-hidden className="mt-1 h-4 w-4 shrink-0 fill-none stroke-black stroke-[1.75] [stroke-linecap:round] [stroke-linejoin:round]"><path d="M3 8.5 6.5 12 13 4.5" /></svg>
                  <span>
                    <span className="block text-base font-medium leading-snug text-black sm:text-[17px]">{g.what}</span>
                    <span className="mt-0.5 block text-pretty text-[15px] leading-snug text-zinc-600">{g.how}</span>
                  </span>
                </li>
              ))}
            </ul>
            <SpotsLeft />
            <PreorderButton innerRef={button} className="mt-3.5 h-14 w-full text-lg" />
            <Saving className="mt-3.5" />
          </div>
        </div>
      </div>
    </div>
  );
}
