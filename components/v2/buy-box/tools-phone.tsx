"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { DOES, STOPS, USE, WHEN } from "@/components/v2/buy-box/places";
import { nick } from "@/components/v2/buy-box/shared";

/** The tools in the order a round uses them. */
const ROUND = STOPS.flatMap((s) => s.ids);

/** "What's on it" below the `sm` divider: a photo of each tool at work, to swipe, with when
    you'd use it written on it. It all follows the finger: each photo slides a little slower
    than its frame, the words of the next tool come up as it arrives, and the bar underneath
    stretches with speed and settles when you stop. With reduced motion only the bar moves. */
export function ToolSlider({ className = "" }: { className?: string }) {
  const row = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const last = useRef({ left: 0, time: 0 });
  const rest = useRef(0);

  const draw = useCallback(() => {
    const r = row.current;
    const thumb = bar.current?.firstElementChild as HTMLElement | null | undefined;
    if (!r?.clientWidth || !bar.current || !thumb) return;
    // The thumb is a fifth of the track, so four of its own widths take it to the end.
    const at = Math.min(1, Math.max(0, r.scrollLeft / (r.scrollWidth - r.clientWidth)));
    thumb.style.transform = `translateX(${at * 400}%)`;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const slides = [...r.children] as HTMLElement[];
    const step = slides[1].offsetLeft - slides[0].offsetLeft;
    slides.forEach((s, i) => {
      // How many slides away from the front this one is.
      const p = calm ? 0 : Math.max(-1, Math.min(1, i - r.scrollLeft / step));
      const [photo, words] = s.querySelectorAll<HTMLElement>("[data-depth], [data-words]");
      photo.style.transform = `translateX(${p * -5.5}%)`;
      // The words are as clear as the slide is in view, so two fit side by side on a tablet.
      const left = s.offsetLeft - r.scrollLeft;
      const seen = (Math.min(r.clientWidth, left + s.offsetWidth) - Math.max(0, left)) / s.offsetWidth;
      words.style.opacity = calm ? "1" : `${0.35 + 0.65 * Math.min(1, Math.max(0, (seen - 0.15) / 0.7))}`;
    });

    const now = performance.now();
    const speed = Math.abs(r.scrollLeft - last.current.left) / Math.max(8, now - last.current.time);
    last.current = { left: r.scrollLeft, time: now };
    if (calm || !speed) return;
    const pull = thumb.firstElementChild as HTMLElement;
    pull.style.transform = `scaleX(${1 + Math.min(0.7, speed * 0.35)})`;
    bar.current.dataset.moving = "";
    clearTimeout(rest.current);
    rest.current = window.setTimeout(() => {
      pull.style.transform = "";
      delete bar.current?.dataset.moving;
    }, 110);
  }, []);

  useEffect(() => {
    const ro = new ResizeObserver(draw);
    if (row.current) ro.observe(row.current);
    return () => {
      ro.disconnect();
      clearTimeout(rest.current);
    };
  }, [draw]);

  return (
    <div className={className}>
      <ul
        ref={row}
        data-slide-group
        aria-label="Each tool in use"
        onScroll={draw}
        className="relative -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto overscroll-x-contain px-5 min-[40rem]:-mx-10 min-[40rem]:scroll-px-10 min-[40rem]:gap-5 min-[40rem]:px-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {ROUND.map((id, i) => (
          <li key={id} className="w-[86%] max-w-[22rem] max-[40rem]:max-w-none shrink-0 snap-start font-inter">
            <div>
              <div className="relative aspect-[10/11] overflow-hidden rounded-md bg-zinc-100">
                <div data-depth style={{ transform: `translateX(${i ? -5.5 : 0}%)` }} className="absolute -inset-x-[7%] inset-y-0">
                  <Image src={USE[id].src} alt={USE[id].alt} fill sizes="(min-width: 640px) 30rem, 98vw" style={{ objectPosition: USE[id].pos }} className="object-cover" />
                </div>
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/65 to-transparent" />
                <p className="absolute bottom-3.5 left-4 font-brand text-lg font-semibold leading-tight tracking-tight text-white">{WHEN[id]}</p>
              </div>
              <div data-words>
                <p className="mt-3.5 text-[17px] font-medium leading-tight text-black">{nick(id)}</p>
                <p className="mt-1 text-[15px] leading-snug text-zinc-600">{DOES[id]}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div data-draw="0.3" className="mx-auto mt-7 w-32">
        <div ref={bar} aria-hidden className="h-[3px] overflow-hidden rounded-full bg-zinc-200 transition-transform duration-300 ease-out data-moving:scale-y-[1.7]">
          <span className="block h-full w-1/5">
            <span className="block h-full rounded-full bg-black transition-transform duration-300 ease-out" />
          </span>
        </div>
      </div>
    </div>
  );
}
