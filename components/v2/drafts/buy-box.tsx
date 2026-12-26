"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Stars } from "@/components/reviews";
import { useBuild } from "@/components/v2/build";
import { EIGHT_DRAFTS } from "@/components/v2/buy-box/eight";
import Stage, { PHOTOS } from "@/components/v2/buy-box/stage";
import Switcher from "@/components/v2/buy-box/switcher";
import { Engraving, PreviewNote, ReserveBar, ReserveButton, Swatches, V2Faq } from "@/components/v2/parts";
import V2Shell from "@/components/v2/shell";
import { TrueScale } from "@/components/v2/true-scale";
import { AVERAGE_RATING, REVIEW_COUNT } from "@/lib/reviews";
import { V2_STEPS, type ActionId } from "@/lib/v2";

const JOBS = [
  { src: "/v2/photo-divot.webp", title: "Fix the dent", body: "Push the button and the fork slides out.", alt: PHOTOS[0].alt },
  { src: "/v2/photo-brush.webp", title: "Clean the groove", body: "The brush springs out and locks. A steel point gets the rest.", alt: PHOTOS[1].alt },
  { src: "/v2/photo-pocket.webp", title: "Put it away", body: "Folded, it's 3.74 inches long.", alt: PHOTOS[2].alt },
];

/** `eight` picks which draft of "where you'll reach for it" to show, counted from 1. */
export default function BuyBox({ eight = 1 }: { eight?: number }) {
  return (
    <V2Shell draft="buy-box">
      <Page eight={eight} />
    </V2Shell>
  );
}

function Page({ eight }: { eight: number }) {
  const cta = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const { setAction } = useBuild();
  const [at, setAt] = useState(eight - 1);
  const { Section: Eight, photos } = EIGHT_DRAFTS[at];

  // Kept in the address, so a link to a draft can be shared.
  const pick = (i: number) => {
    setAt(i);
    setAction(null);
    history.replaceState(null, "", `?eight=${i + 1}`);
    requestAnimationFrame(() => list.current?.scrollIntoView({ behavior: "smooth" }));
  };

  const open = (a: ActionId) => {
    setAction(a);
    stage.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  return (
    <>
      <section className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-x-14 px-5 pt-20 sm:grid-cols-[minmax(0,1.6fr)_minmax(21rem,1fr)] sm:grid-rows-[auto_1fr] sm:px-8 sm:pt-28">
        <div className="pb-5 sm:col-start-2 sm:pb-0 sm:pt-2">
          <h1 className="font-brand text-[1.8rem] font-medium leading-[1.05] tracking-tight text-black sm:text-[clamp(1.9rem,2.7vw,2.75rem)]">
            Caddie Companion V2
          </h1>
          <p className="mt-2 font-inter text-[17px] leading-snug text-zinc-600 sm:mt-4 sm:text-xl">
            Eight golf tools in under four inches.
          </p>
          <p className="mt-4 hidden items-center gap-2.5 font-inter text-[15px] text-zinc-600 sm:flex">
            <Stars rating={AVERAGE_RATING} className="h-4 w-4" />
            {AVERAGE_RATING.toFixed(1)} from {REVIEW_COUNT} reviews of the original
          </p>
        </div>

        <div ref={stage} className="sm:col-start-1 sm:row-span-2 sm:row-start-1">
          <Stage />
        </div>

        <div className="pt-6 sm:col-start-2 sm:pt-8">
          <div className="flex flex-wrap justify-between gap-x-2 gap-y-5 sm:justify-start sm:gap-x-8">
            <Swatches part="flag" />
            <Swatches part="panel" />
          </div>
          <Engraving className="mt-5" label="Engrave the flag" />

          <div className="mt-7 border-t border-black/10 pt-6">
            <p className="flex items-baseline gap-3 font-inter">
              <span className="text-3xl font-medium tracking-tight text-black">$1</span>
              <span className="text-zinc-600">today, refundable until you order</span>
            </p>
            <ReserveButton innerRef={cta} className="mt-4 h-14 w-full text-lg" />
            <p className="mt-4 font-inter text-[15px] leading-relaxed text-zinc-600">
              Holds your place and this exact build. We&apos;ll email you the final price and ship
              date first, then you decide.
            </p>
          </div>
        </div>
      </section>

      {/* What it does, in three pictures. */}
      {!photos && (
        <section className="mt-20 sm:mt-32">
          <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-2">
            {JOBS.map((j) => (
              <figure key={j.title} className="w-[82%] shrink-0 snap-center sm:w-auto">
                <Image
                  src={j.src}
                  alt={j.alt}
                  width={1122}
                  height={1402}
                  sizes="(min-width: 1024px) 33vw, 82vw"
                  className="aspect-[4/5] w-full rounded-lg object-cover"
                />
                <figcaption className="px-1 pt-5 sm:px-6 sm:pt-7">
                  <h2 className="font-brand text-2xl font-medium tracking-tight text-black sm:text-4xl">{j.title}</h2>
                  <p className="mt-1.5 max-w-sm font-inter text-[17px] leading-snug text-zinc-600">{j.body}</p>
                </figcaption>
              </figure>
            ))}
          </div>
          <PreviewNote className="px-5 pt-8 text-zinc-600 sm:px-8" />
        </section>
      )}

      {/* All eight, by where they get used. */}
      <div ref={list}>
        <Eight open={open} />
        {photos && <PreviewNote className="px-5 pt-5 text-zinc-600 sm:px-8" />}
      </div>

      {/* Size, honestly. */}
      <section className="mt-24 bg-surface sm:mt-40">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-20 sm:grid-cols-[1fr_1.35fr] sm:gap-20 sm:px-8 sm:py-32">
          <div>
            <h2 className="font-brand text-4xl font-medium leading-[1.05] tracking-tight text-black sm:text-6xl">
              Two more tools. Half the bulk.
            </h2>
            <p className="mt-6 max-w-md font-inter text-lg leading-relaxed text-zinc-600">
              Shown to scale. V2 leaves out the knife and the Torx driver to get there, so if you use
              those, the original is still the one to carry. V2&apos;s weight is our target.
            </p>
          </div>
          <TrueScale />
        </div>
      </section>

      {/* The $1. */}
      <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 sm:py-40">
        <h2 className="font-brand text-4xl font-medium leading-[1.05] tracking-tight text-black sm:text-6xl">What $1 gets you</h2>
        <ol className="mt-10 grid gap-10 sm:mt-16 sm:grid-cols-3 sm:gap-12">
          {V2_STEPS.map((s) => (
            <li key={s.title} className="border-t border-black pt-5">
              <h3 className="font-inter text-xl font-medium text-black">{s.title}</h3>
              <p className="mt-2 max-w-sm font-inter text-[17px] leading-relaxed text-zinc-600">{s.body}</p>
            </li>
          ))}
        </ol>
        <ReserveButton className="mt-12 h-14 w-full text-lg sm:w-auto sm:px-10" />
        <div className="mt-24 sm:mt-32 sm:grid sm:grid-cols-[1fr_1.9fr] sm:gap-16">
          <h2 className="font-brand text-3xl font-medium tracking-tight text-black sm:text-4xl">Questions</h2>
          <V2Faq className="mt-8 sm:mt-0" />
        </div>
      </section>
      <ReserveBar after={cta} />
      <Switcher
        rows={[
          { label: "Where it's used", names: EIGHT_DRAFTS.map((d) => d.name), at, pick },
        ]}
      />
    </>
  );
}
