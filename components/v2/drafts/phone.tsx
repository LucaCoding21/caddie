"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { DOES, STOPS, USE } from "@/components/v2/buy-box/places";
import { FourPlaces } from "@/components/v2/buy-box/reach-phone";
import { ToolSlider } from "@/components/v2/buy-box/tools-phone";
import { Chevron, nick } from "@/components/v2/buy-box/shared";
import { V2_TOOLS, type ToolId } from "@/lib/v2";

/* Phone drafts of "Where you'll reach for it" and "What's on it". The page shows only draft 5. */

const none = () => {};
const when = (id: ToolId) => V2_TOOLS.find((t) => t.id === id)!.when;

export default function PhoneDrafts() {
  return (
    <main className="bg-white pb-24">
      <Draft n={1} name="Four places"><FourPlaces /></Draft>
      <Draft n={2} name="Swipe the hole"><SwipeTheHole open={none} /></Draft>
      <Draft n={3} name="Card on the map"><CardOnMap /></Draft>
      <Draft n={4} name="Straight list"><StraightList /></Draft>
      <Tools n={5} name="Tool slider"><ToolSlider /></Tools>
      <Tools n={6} name="Photo row"><PhotoRow /></Tools>
      <Tools n={7} name="Photo grid"><PhotoGrid /></Tools>
    </main>
  );
}

function Draft({ n, name, children }: { n: number; name: string; children: React.ReactNode }) {
  return (
    <section data-draft={n} aria-label={`Draft ${n}, ${name}`} className="overflow-hidden px-5 pt-16">
      <h2 className="font-brand text-[1.625rem] font-semibold leading-[1.1] tracking-tight text-black">Where you&apos;ll reach for it</h2>
      <p className="mb-6 mt-2.5 font-inter text-base leading-relaxed text-zinc-600">Two tools for every part of the round.</p>
      {children}
    </section>
  );
}

function Tools({ n, name, children }: { n: number; name: string; children: React.ReactNode }) {
  return (
    <section data-draft={n} aria-label={`Draft ${n}, ${name}`} className="overflow-hidden px-5 pt-16">
      <h2 className="text-center font-brand text-[1.625rem] font-semibold leading-[1.1] tracking-tight text-black">What&apos;s on it</h2>
      <p className="mb-8 mt-2.5 text-center font-inter text-base text-zinc-600">All eight, doing their jobs.</p>
      {children}
    </section>
  );
}

/** One row of photos, with the next one showing at the edge. */
function PhotoRow() {
  return (
    <ul className="-mx-5 flex snap-x snap-mandatory scroll-pl-5 gap-2.5 overflow-x-auto px-5 font-inter [scrollbar-width:none]">
      {V2_TOOLS.map(({ id }) => (
        <li key={id} className="w-[76%] shrink-0 snap-start">
          <div className="relative aspect-[4/5] overflow-hidden rounded-md"><Image src={USE[id].src} alt={USE[id].alt} fill sizes="76vw" className="object-cover" style={{ objectPosition: USE[id].pos }} /></div>
          <p className="mt-3 text-[17px] font-medium leading-tight text-black">{nick(id)}</p>
          <p className="mt-1 text-[15px] leading-snug text-zinc-600">{DOES[id]}</p>
        </li>
      ))}
    </ul>
  );
}

/** The grid as it was, with the photos already showing. */
function PhotoGrid() {
  return (
    <ul className="grid grid-cols-2 gap-2.5 font-inter">
      {V2_TOOLS.map(({ id }) => (
        <li key={id} className="relative aspect-square overflow-hidden rounded-md">
          <Image src={USE[id].src} alt={USE[id].alt} fill sizes="50vw" className="object-cover" style={{ objectPosition: USE[id].pos }} />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/70 to-transparent" />
          <p className="absolute inset-x-3 bottom-3 text-[15px] font-medium text-white">{nick(id)}</p>
        </li>
      ))}
    </ul>
  );
}

/** The desktop idea stood on end: the map fills the frame and a card sits on it. */
function CardOnMap() {
  const [on, setOn] = useState(0);
  const step = (by: number) => setOn((on + by + STOPS.length) % STOPS.length);
  const s = STOPS[on];
  return (
    <div className="relative h-[36rem] overflow-hidden rounded-xl [container-type:size]">
      <div className="absolute left-0 top-0 aspect-[724/2172] w-[130cqw] transition-transform duration-1000" style={{ transform: `translate(calc(50cqw - ${1 - s.y / 100} * 130cqw), clamp(100cqh - 390cqw, 8rem - ${s.x / 100} * 390cqw, 0px))` }}>
        <Image src="/v2/hole-air-tall.webp" alt="" fill sizes="130vw" className="object-cover" />
      </div>
      <div className="absolute inset-x-2.5 bottom-2.5 rounded-lg bg-white p-3.5">
        <div className="flex items-center justify-between">
          <h3 className="font-brand text-lg font-semibold tracking-tight text-black">{s.place}</h3>
          <div className="flex gap-2">
            {[-1, 1].map((by) => (
              <button key={by} type="button" aria-label={by < 0 ? "Previous place" : "Next place"} onClick={() => step(by)} className="grid h-11 w-11 place-items-center rounded-full bg-[#f4f5f6]"><Chevron className={by < 0 ? "rotate-180" : ""} /></button>
            ))}
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5 font-inter">
          {s.ids.map((id) => (
            <div key={id}>
              <div className="relative aspect-square overflow-hidden rounded-md"><Image src={USE[id].src} alt={USE[id].alt} fill sizes="45vw" className="object-cover" style={{ objectPosition: USE[id].pos }} /></div>
              <p className="mt-2 text-[15px] font-medium leading-tight text-black">{nick(id)}</p>
              <p className="mt-1 text-[13px] leading-snug text-zinc-600">{when(id)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** No map and nothing to press: every place in one scroll. */
function StraightList() {
  return (
    <div className="grid gap-10">
      {STOPS.map((s) => (
        <div key={s.place}>
          <h3 className="font-brand text-lg font-semibold tracking-tight text-black">{s.place}</h3>
          <div className="mt-3 grid grid-cols-2 gap-2.5 font-inter">
            {s.ids.map((id) => (
              <div key={id}>
                <div className="relative aspect-square overflow-hidden rounded-md"><Image src={USE[id].src} alt={USE[id].alt} fill sizes="45vw" className="object-cover" style={{ objectPosition: USE[id].pos }} /></div>
                <p className="mt-2 text-[15px] font-medium leading-tight text-black">{nick(id)}</p>
                <p className="mt-1 text-[13px] leading-snug text-zinc-600">{when(id)}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---- The hole from above, played by swiping the photos. Dropped: the aerial is hard to read on a phone. */

type Open = (id: ToolId) => void;
const TABS = ["Tee", "Fairway", "Green", "Turn"];
/** `hole-above.webp` is 4040 by 944, with the hole itself set in from its edges. */
const MAP = { w: 4040, h: 944 };
const SPOTS = STOPS.map((s) => ({ x: (s.x * 21.72 + 1154) / MAP.w, y: (s.y * 7.24 + 110) / MAP.h }));
/** How much taller than its frame the map is drawn. */
const ZOOM = 1.75;

/** One tool at work. A press opens it on the live model. */
function Job({ id, open, sizes, crop = "aspect-[4/5]", className = "" }: { id: ToolId; open: Open; sizes: string; crop?: string; className?: string }) {
  return (
    <button type="button" onClick={() => open(id)} className={`block min-w-0 cursor-pointer touch-manipulation text-left font-inter ${className}`}>
      <span className={`relative block w-full overflow-hidden rounded-md bg-zinc-100 ${crop}`}>
        <Image src={USE[id].src} alt={USE[id].alt} fill sizes={sizes} style={{ objectPosition: USE[id].pos }} className="object-cover" />
      </span>
      <span className="mt-2.5 block text-[15px] font-medium leading-tight text-black">{nick(id)}</span>
      <span className="mt-1 block text-pretty text-[13px] leading-snug text-zinc-600">{when(id)}</span>
    </button>
  );
}

/** The hole on top, the two tools under it. Swiping the photos plays the ball down the
    hole in step with the finger, and the names jump straight to a place. */
function SwipeTheHole({ open, strip = false }: { open: Open; strip?: boolean }) {
  const frame = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const [on, setOn] = useState(0);

  const draw = useCallback(() => {
    const f = frame.current, m = map.current, r = row.current;
    if (!f || !m || !r || !r.clientWidth) return;
    const [a, b] = r.children as unknown as HTMLElement[];
    const raw = Math.min(STOPS.length - 1, Math.max(0, r.scrollLeft / (b.offsetLeft - a.offsetLeft)));
    const i = Math.min(STOPS.length - 2, Math.floor(raw));
    // In the long strip the ball waits while the second photo of a place goes by.
    const t = strip ? Math.max(0, (raw - i) * 2 - 1) : raw - i;
    const at = (k: "x" | "y") => SPOTS[i][k] + (SPOTS[i + 1][k] - SPOTS[i][k]) * t;
    const h = f.clientHeight * ZOOM;
    const w = (h * MAP.w) / MAP.h;
    m.style.transform = `translate3d(${f.clientWidth / 2 - at("x") * w}px, ${f.clientHeight / 2 - at("y") * h}px, 0)`;
    setOn(Math.round(i + t));
  }, [strip]);

  useEffect(() => {
    draw();
    const ro = new ResizeObserver(draw);
    if (frame.current) ro.observe(frame.current);
    return () => ro.disconnect();
  }, [draw]);

  const go = (i: number) => {
    const r = row.current;
    if (!r) return;
    const [a, to] = [r.children[0], r.children[i]] as HTMLElement[];
    r.scrollTo({
      left: to.offsetLeft - a.offsetLeft,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  return (
    <div>
      <div ref={frame} className="relative h-[clamp(11rem,52vw,20rem)] overflow-hidden rounded-xl bg-[#6d7d4c]">
        <div ref={map} className="absolute left-0 top-0 will-change-transform" style={{ height: `${ZOOM * 100}%`, aspectRatio: `${MAP.w} / ${MAP.h}` }}>
          <Image src="/v2/hole-above.webp" alt="A golf hole from above, from the tee to the clubhouse" fill sizes="(min-width: 640px) 2400px, 1500px" className="max-w-none object-cover" />
        </div>
        <span aria-hidden className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,.55)]" />
      </div>
      <div role="group" aria-label="Part of the round" className="mt-2 flex justify-between">
        {STOPS.map((s, i) => (
          <button
            key={s.place}
            type="button"
            aria-label={s.place}
            aria-pressed={on === i}
            onClick={() => go(i)}
            className="h-12 cursor-pointer touch-manipulation px-3 font-brand text-base font-semibold tracking-tight text-zinc-500 transition-colors first:-ml-3 last:-mr-3 aria-pressed:text-black"
          >
            {TABS[i]}
          </button>
        ))}
      </div>
      <ul
        ref={row}
        onScroll={draw}
        className={`relative -mx-5 mt-1 flex snap-x snap-mandatory scroll-pl-5 overflow-x-auto overscroll-x-contain pl-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${strip ? "gap-2.5 pr-[calc(36vw-1.25rem)]" : "gap-6 pr-5"}`}
      >
        {STOPS.map((s) => (
          <li key={s.place} aria-label={s.place} className={strip ? "flex shrink-0 gap-2.5" : "grid w-full shrink-0 snap-start snap-always grid-cols-2 gap-2.5"}>
            {s.ids.map((id) => (
              <Job key={id} id={id} open={open} sizes={strip ? "64vw" : "48vw"} crop={strip ? "aspect-square" : undefined} className={strip ? "w-[64vw] snap-start" : ""} />
            ))}
          </li>
        ))}
      </ul>
    </div>
  );
}
