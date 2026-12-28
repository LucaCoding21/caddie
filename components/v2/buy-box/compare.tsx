import { V2_SPECS } from "@/lib/v2";

/* The white container on the grass. The two columns are as wide as the tools are
   long, so both are at one scale without anything having to say so. Phones stack them from
   the same left edge, V2 first, so the difference shows, with the weights in large type and
   what V2 leaves out at the end. */

const TOOLS = [
  { name: "The original", src: "/v2/v1-black.webp", w: 1033, h: 271, wide: "", ...V2_SPECS.v1 },
  { name: "V2", src: "/v2/flat-blue.webp", w: 1100, h: 237, wide: "max-[40rem]:w-[74.8%]", ...V2_SPECS.v2 },
];

/** A thin gray line as long as the tool above it, with the length in the middle. */
function Length({ inches, wait }: { inches: number; wait: number }) {
  return (
    <div data-draw={wait} className="mt-5 flex items-center gap-3 sm:mt-7">
      <span aria-hidden className="h-2 w-px bg-zinc-300" />
      <span aria-hidden className="-ml-3 h-px flex-1 bg-zinc-300" />
      <span className="font-inter text-[13px] tabular-nums text-zinc-500 max-[40rem]:text-[15px] sm:text-sm">{inches} in</span>
      <span aria-hidden className="-mr-3 h-px flex-1 bg-zinc-300" />
      <span aria-hidden className="h-2 w-px bg-zinc-300" />
    </div>
  );
}

export function Compare() {
  return (
    <div className="px-5 pb-8 pt-10 max-[40rem]:flex max-[40rem]:flex-col min-[40rem]:px-12 min-[40rem]:py-16 sm:px-24 sm:py-24">
      <div className="grid gap-5 max-[40rem]:contents sm:gap-6">
        <h2 className="text-balance font-brand text-[1.625rem] font-semibold leading-[1.2] tracking-tight text-black sm:text-[2.25rem] sm:leading-[1.1]">
          Easier to carry than the original.
        </h2>
        <p className="max-w-[34rem] text-pretty font-inter text-base leading-relaxed text-zinc-600 max-[40rem]:order-last max-[40rem]:mt-8 max-[40rem]:border-t max-[40rem]:border-zinc-200 max-[40rem]:pt-6 sm:text-[17px]">
          V2 doesn&apos;t have the knife or the Torx driver. If you use those a lot, the original is still the one for you.
        </p>
      </div>
      <div data-rise-group className="mt-10 grid gap-12 min-[40rem]:mt-16 min-[40rem]:grid-cols-[5fr_3.74fr] min-[40rem]:items-end min-[40rem]:gap-14 sm:mt-24 sm:gap-28">
        {TOOLS.map((t, i) => (
          <figure key={t.name} className={i ? "max-[40rem]:order-first" : ""}>
            <div className={t.wide}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={t.src} alt={`${t.name}, folded`} width={t.w} height={t.h} loading="lazy" className="h-auto w-full" />
              <Length inches={t.long} wait={0.25 + i * 0.2} />
            </div>
            <figcaption className="mt-4 font-inter max-[40rem]:flex max-[40rem]:items-baseline max-[40rem]:justify-between sm:mt-5">
              <span className="block text-[15px] font-medium text-black max-[40rem]:text-[17px]">{t.name}</span>
              <span className={`mt-0.5 block text-[13px] text-zinc-500 max-[40rem]:font-brand max-[40rem]:text-[1.625rem] max-[40rem]:font-semibold max-[40rem]:leading-none max-[40rem]:tracking-tight sm:text-sm ${i ? "max-[40rem]:text-black" : ""}`}>
                {t.weight}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
