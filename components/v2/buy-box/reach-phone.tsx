import Image from "next/image";
import { STOPS, USE } from "@/components/v2/buy-box/places";
import { nick } from "@/components/v2/buy-box/shared";

/** One photo that looks like each place, in the order of STOPS. */
const SCENES = [
  USE.cleat,
  USE.brush,
  { src: "/v2/photo-green.webp", alt: "V2 folded on a putting green beside a ball", pos: "84% 50%" },
  USE.opener,
];

/** Dropped, kept for the drafts page: one photo standing for two tools was confusing.
    "Where you'll reach for it" below the `sm` divider: four places to swipe through, each a
    photo with its name on it and, stacked under it, the two tools you'd use there. The next one shows at the edge. */
export function FourPlaces() {
  return (
    <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto overscroll-x-contain px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {STOPS.map((s, i) => (
        <li key={s.place} className="w-[86%] max-w-[26rem] shrink-0 snap-start">
          <div className="relative aspect-[10/11] overflow-hidden rounded-md bg-zinc-100">
            <Image src={SCENES[i].src} alt={SCENES[i].alt} fill sizes="(min-width: 640px) 26rem, 86vw" style={{ objectPosition: SCENES[i].pos }} className="object-cover" />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/70 to-transparent" />
            <h3 className="absolute bottom-4 left-4 font-brand text-[1.375rem] font-semibold leading-tight tracking-tight text-white">{s.place}</h3>
          </div>
          <ul className="mt-4 grid gap-2 font-inter text-[17px] font-medium leading-tight text-black">
            {s.ids.map((id) => (
              <li key={id}>{nick(id)}</li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
