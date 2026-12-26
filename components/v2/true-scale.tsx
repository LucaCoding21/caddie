import { V2_SPECS } from "@/lib/v2";

/**
 * V1 and V2 at true relative scale. Both cutouts are cropped to the body, so
 * width is simply inches over inches: 5 in against 3.74 in.
 */
export function TrueScale({ dark = false, className = "" }: { dark?: boolean; className?: string }) {
  const { v1, v2 } = V2_SPECS;
  const rows = [
    { name: "The original", src: "/v2/v1-black.webp", w: 1033, h: 271, inches: v1.long, more: `${v1.weight}, ${v1.tools} tools` },
    { name: "V2", src: "/v2/flat-blue.webp", w: 1100, h: 237, inches: v2.long, more: `${v2.weight}, ${v2.tools} tools` },
  ];
  return (
    <div className={`flex flex-col gap-10 md:gap-14 ${className}`}>
      {rows.map((r) => (
        <figure key={r.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={r.src}
            alt={`${r.name}, folded, ${r.inches} inches long`}
            width={r.w}
            height={r.h}
            loading="lazy"
            style={{ width: `${(r.inches / v1.long) * 100}%` }}
            className="h-auto"
          />
          <div
            aria-hidden
            style={{ width: `${(r.inches / v1.long) * 100}%` }}
            className={`mt-5 h-2 border-x border-b ${dark ? "border-white/40" : "border-black/35"}`}
          />
          <figcaption className="mt-3 flex flex-wrap items-baseline gap-x-4 font-inter">
            <span className={`text-lg font-medium ${dark ? "text-white" : "text-black"}`}>{r.name}</span>
            <span className={`tabular-nums ${dark ? "text-white/70" : "text-zinc-600"}`}>
              {r.inches} in. {r.more}
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
