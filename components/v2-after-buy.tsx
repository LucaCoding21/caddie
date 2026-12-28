import Link from "next/link";
import { V2_SPECS } from "@/lib/v2";

/**
 * V2 on the buy page, under the questions, so only people who scrolled past the whole order
 * form without buying meet it. Both tools are drawn to one scale. The buttons are black and
 * outlined: blue on this page belongs to the $39 order.
 */
const TOOLS = [
  { name: "The original", note: "", src: "/v2/v1-black.webp", w: 1033, h: 271, ...V2_SPECS.v1 },
  { name: "V2", note: ", design preview", src: "/v2/flat-blue.webp", w: 1100, h: 237, ...V2_SPECS.v2 },
];

export default function V2AfterBuy() {
  return (
    <section data-after-buy aria-labelledby="v2-after-buy" className="w-full bg-[#fafaf7] px-6 py-20 md:px-12 lg:py-32">
      {/* On phones the tools come between the heading and the words. */}
      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-2 lg:gap-x-20">
        <h2 id="v2-after-buy" className="font-brand text-[1.875rem] font-semibold leading-[1.1] tracking-tight text-black lg:self-end lg:text-[2.625rem]">
          Want something slimmer?
        </h2>
        <div className="mt-10 grid w-full max-w-[26rem] gap-9 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:max-w-[36rem] lg:gap-12">
          {TOOLS.map((t) => (
            <figure key={t.name} style={{ width: `${(t.long / V2_SPECS.v1.long) * 100}%` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.src} alt={`${t.name}, folded`} width={t.w} height={t.h} loading="lazy" className="h-auto w-full" />
              <figcaption className="mt-4 font-inter text-[15px] leading-snug lg:mt-5 lg:text-base">
                <span className="font-medium text-black">{t.name}</span>
                <span className="ml-3 whitespace-nowrap text-zinc-500">{t.long} in, {t.weight.toLowerCase()}{t.note}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-10 lg:mt-5">
          <p className="max-w-[29rem] text-pretty font-inter text-lg leading-relaxed text-zinc-600">
            V2 is smaller and lighter than the original. Reserve one for $1, refundable until you order.
          </p>
          <div className="mt-8 flex max-w-[24rem] flex-col gap-3 font-inter text-base lg:mt-10 xl:max-w-none xl:flex-row">
            <Link href="/v2" className="inline-flex min-h-12 items-center justify-center rounded-md bg-black px-7 font-semibold text-white transition-colors hover:bg-zinc-800">
              Reserve your spot for $1
            </Link>
            <Link href="/v2#in-action" className="inline-flex min-h-12 items-center justify-center rounded-md border border-zinc-300 px-7 font-medium text-black transition-colors hover:border-black">
              See it in action
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
