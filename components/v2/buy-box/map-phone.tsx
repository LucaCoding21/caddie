"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { FLAGS, STOPS, USE } from "@/components/v2/buy-box/places";
import { nick } from "@/components/v2/buy-box/shared";
import { V2_TOOLS, type ToolId } from "@/lib/v2";

const when = (id: ToolId) => V2_TOOLS.find((t) => t.id === id)!.when;

/** Where the place sits in the frame: a little left of the middle, above the card, with room
    for the longest name on a small phone. */
const FOCUS = { x: "min(44cqw, 100cqw - 14rem)", y: "9.75rem" };
/** `hole-above` is 4040 by 944. This tall, it still reaches the bottom of the frame when a place
    is up at FOCUS. */
const RATIO = 4040 / 944;
const TALL = `(2.06 * (100cqh - ${FOCUS.y}))`;
const pan = (x: number, y: number) => `translate3d(calc(${FOCUS.x} - ${x * RATIO} * ${TALL}), calc(${FOCUS.y} - ${y} * ${TALL}), 0)`;

/** The hole from above below the `sm` divider. Each place is a card with its two tools, and
    swiping the cards walks the map along in step with the finger. The place names are flags
    in the ground, so they move with it. With reduced motion the map jumps instead. */
export function PhoneMap({ title }: { title: string }) {
  const map = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const [on, setOn] = useState(0);

  /** How far each card is along the row. The last ones can't always reach the left edge. */
  const stops = useCallback(() => {
    const r = row.current!;
    const cards = [...r.children] as HTMLElement[];
    return cards.map((c) => Math.min(c.offsetLeft - cards[0].offsetLeft, r.scrollWidth - r.clientWidth));
  }, []);

  const draw = useCallback(() => {
    const r = row.current;
    if (!r?.clientWidth || !map.current) return;
    const at = stops();
    let i = at.findLastIndex((left) => left <= r.scrollLeft);
    i = Math.min(at.length - 2, Math.max(0, i));
    let t = Math.min(1, Math.max(0, (r.scrollLeft - at[i]) / (at[i + 1] - at[i] || 1)));
    setOn(i + Math.round(t));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) t = Math.round(t);
    const mix = (k: "x" | "y") => FLAGS[i][k] + (FLAGS[i + 1][k] - FLAGS[i][k]) * t;
    map.current.style.transform = pan(mix("x"), mix("y"));
  }, [stops]);

  useEffect(() => {
    const ro = new ResizeObserver(draw);
    if (row.current) ro.observe(row.current);
    return () => ro.disconnect();
  }, [draw]);

  const go = (i: number) =>
    row.current?.scrollTo({
      left: stops()[i],
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });

  return (
    <section className="pt-16 sm:hidden">
      <h2 data-rise className="text-balance px-5 text-center font-brand text-[1.625rem] font-semibold leading-[1.1] tracking-tight text-black">{title}</h2>
      <div data-grow className="relative mt-8 overflow-hidden bg-[#6d7d4c] pt-[15.5rem]">
        <div data-settle className="absolute inset-0 [container-type:size]">
          <div ref={map} className="absolute left-0 top-0" style={{ height: `calc${TALL}`, aspectRatio: RATIO, transform: pan(FLAGS[0].x, FLAGS[0].y) }}>
            <Image src="/v2/hole-above.webp" alt="A golf hole from above, from the tee to the clubhouse" fill sizes="1000px" className="object-cover" />
            {STOPS.map((s, i) => (
              <div key={s.place} aria-hidden className="absolute" style={{ left: `${FLAGS[i].x * 100}%`, top: `${FLAGS[i].y * 100}%` }}>
                <span className="absolute -left-2 -top-[3px] h-1.5 w-4 rounded-[50%] bg-black/45" />
                <span className="absolute -left-px bottom-0 h-28 w-0.5 bg-white" />
                <span className="absolute bottom-20 left-0 whitespace-nowrap bg-white py-2 pl-3 pr-6 font-inter text-[15px] font-medium leading-none text-black [clip-path:polygon(0_0,100%_0,calc(100%-10px)_50%,100%_100%,0_100%)]">{s.place}</span>
              </div>
            ))}
          </div>
        </div>
        <ul
          ref={row}
          data-slide-group
          onScroll={draw}
          className="relative flex snap-x snap-mandatory scroll-px-5 gap-2.5 overflow-x-auto overscroll-x-contain px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {STOPS.map((s) => (
            <li key={s.place} className="w-[88%] max-w-[26rem] shrink-0 snap-start snap-always">
              <div className="h-full rounded-lg bg-white p-3 pb-4">
                <h3 className="sr-only">{s.place}</h3>
                <div className="grid grid-cols-2 gap-2.5 font-inter">
                  {s.ids.map((id) => (
                    <div key={id}>
                      <div className="relative aspect-square overflow-hidden rounded-md bg-zinc-100">
                        <Image src={USE[id].src} alt={USE[id].alt} fill sizes="(min-width: 480px) 200px, 42vw" style={{ objectPosition: USE[id].pos }} className="object-cover" />
                      </div>
                      <p className="mt-2.5 text-[15px] font-medium leading-tight text-black">{nick(id)}</p>
                      <p className="mt-1 text-pretty text-sm leading-snug text-zinc-600">{when(id)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div role="group" aria-label="Part of the round" className="relative flex justify-center py-1">
          {STOPS.map((s, i) => (
            <button key={s.place} type="button" aria-label={s.place} aria-pressed={on === i} onClick={() => go(i)} className="group grid h-11 w-11 cursor-pointer touch-manipulation place-items-center">
              <span className="h-1 w-8 rounded-full bg-white/45 transition-colors duration-200 group-aria-pressed:bg-white group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-white motion-reduce:transition-none" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
