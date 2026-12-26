"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ComponentType, type CSSProperties } from "react";
import { Chevron, nick, useWide } from "@/components/v2/buy-box/shared";
import { V2_TOOLS, type ToolId } from "@/lib/v2";

/* Five takes on one idea: show the place each tool gets used, not the tool. In
   every one, "See it open" opens that tool on the live model up the page. */

type Props = { open: (id: ToolId) => void };
const tool = (id: ToolId) => V2_TOOLS.find((t) => t.id === id)!;
const H2 = "text-balance font-brand text-4xl font-medium leading-[1.05] tracking-tight text-black sm:text-6xl";
const WRAP = "mx-auto max-w-[1440px] px-5 pt-24 sm:px-8 sm:pt-40";
const TITLE = "Where you'll reach for it";

/** The four places. `x` is how far along the aerial each one sits, in percent. */
const STOPS: { place: string; ids: [ToolId, ToolId]; x: number; y: number }[] = [
  { place: "On the tee", ids: ["cleat", "clip"], x: 5.6, y: 51 },
  { place: "In the fairway", ids: ["brush", "spike"], x: 35.5, y: 53 },
  { place: "On the green", ids: ["divot", "marker"], x: 67.5, y: 46 },
  { place: "At the turn", ids: ["opener", "cigar"], x: 88.6, y: 47.5 },
];

/** Every tool, doing its job. `pos` keeps the action in frame when a tall crop cuts the sides. */
const USE: Record<ToolId, { src: string; alt: string; pos: string }> = {
  cleat: { src: "/v2/photo-cleat.webp", alt: "V2's two steel prongs turning a spike on a golf shoe", pos: "58% 50%" },
  clip: { src: "/v2/photo-bag.webp", alt: "V2 clipped to a canvas golf bag", pos: "50% 55%" },
  brush: { src: "/v2/photo-brush.webp", alt: "V2's club brush cleaning mud off a wedge", pos: "50% 50%" },
  spike: { src: "/v2/photo-groove.webp", alt: "The steel point on V2's brush scraping dirt out of a wedge groove", pos: "62% 50%" },
  divot: { src: "/v2/photo-divot.webp", alt: "V2's divot fork lifting a pitch mark on a green", pos: "50% 60%" },
  marker: { src: "/v2/photo-marker.webp", alt: "V2's steel ball marker going down behind a ball", pos: "36% 60%" },
  opener: { src: "/v2/photo-opener.webp", alt: "V2's bottle opener lifting a cap on a clubhouse terrace", pos: "48% 50%" },
  cigar: { src: "/v2/photo-cigar.webp", alt: "A cigar set through V2's cutter", pos: "52% 50%" },
};

function SeeOpen({ id, open, className = "" }: Props & { id: ToolId; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => open(id)}
      aria-label={`See the ${tool(id).name.toLowerCase()} open`}
      className={`group/see inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-white pl-5 pr-4 font-inter text-[15px] font-medium text-black shadow-[0_1px_3px_rgba(17,17,17,.2)] transition-colors hover:bg-black hover:text-white ${className}`}
    >
      See it open <Chevron className="transition-transform group-hover/see:translate-x-0.5" />
    </button>
  );
}

/** The job itself, cropped close. */
function Close({ id, className, sizes = "96px" }: { id: ToolId; className: string; sizes?: string }) {
  return <Image src={`/v2/use-${id}.webp`} alt="" width={320} height={320} sizes={sizes} className={`shrink-0 rounded-lg object-cover ${className}`} />;
}

/** The tool at work, its name, and the moment. */
function ToolRow({ id, open }: Props & { id: ToolId }) {
  return (
    <button type="button" onClick={() => open(id)} className="group -mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center gap-2.5 rounded-xl p-2 text-left font-inter transition-colors hover:bg-[#eef0f1] sm:gap-4">
      <Close id={id} className="h-12 w-12 sm:h-19 sm:w-19" />
      <span className="min-w-0 leading-snug">
        <span className="block text-base font-medium text-black sm:text-lg">{nick(id)}</span>
        <span className="block text-[13px] text-zinc-600 sm:text-[15px]">{tool(id).when}</span>
      </span>
    </button>
  );
}

/* --------------------------------------------------------------- 1. From above */

const LIGHT = (x: number, y: number) => `radial-gradient(circle at ${x}% ${y}%, transparent 0, transparent 9%, rgba(8,14,8,.62) 24%)`;

/** The hole, photographed from a drone. Four places, each with its two tools under it. */
function FromAbove({ open }: Props) {
  const [on, setOn] = useState<number | null>(null);
  return (
    <section className={WRAP}>
      <h2 className={H2}>{TITLE}</h2>

      <div className="mt-14 hidden sm:block">
        <div className="relative aspect-[3/1] overflow-hidden rounded-xl">
          <Image src="/v2/hole-air.webp" alt="A golf hole from above, from the tee to the clubhouse" fill sizes="(min-width: 1440px) 1376px, 100vw" className="object-cover" />
          {STOPS.map((s, i) => (
            <div key={s.place} aria-hidden style={{ background: LIGHT(s.x, s.y) }} className={`absolute inset-0 transition-opacity duration-300 ${on === i ? "opacity-100" : "opacity-0"}`} />
          ))}
          <svg aria-hidden viewBox="0 0 2172 724" className="absolute inset-0 h-full w-full" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round">
            <path d="M122 369Q450 150 771 384M771 384Q1130 130 1466 333" strokeDasharray="1 13" />
          </svg>
          {STOPS.map((s, i) => (
            <span key={s.place} aria-hidden style={{ left: `${s.x}%`, top: `${s.y}%` }} className="absolute bottom-0 w-px -translate-x-1/2 bg-white">
              <span className={`absolute left-1/2 top-0 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white transition-colors ${on === i ? "bg-accent" : "bg-black"}`} />
            </span>
          ))}
        </div>
        <ol className="grid grid-cols-4">
          {STOPS.map((s, i) => (
            <li key={s.place} onMouseEnter={() => setOn(i)} onMouseLeave={() => setOn(null)} onFocus={() => setOn(i)} onBlur={() => setOn(null)} className="relative pr-6 pt-10">
              {/* The pin's line carries on out of the photo to the words. */}
              <span aria-hidden style={{ left: `${(s.x - i * 25) * 4}%` }} className="absolute top-0 h-7 w-px -translate-x-1/2 bg-black/40" />
              <span aria-hidden className={`absolute left-0 right-6 top-7 h-px transition-colors ${on === i ? "bg-black" : "bg-black/40"}`} />
              <h3 className="mb-3 font-brand text-[1.75rem] font-medium leading-tight tracking-tight text-black">{s.place}</h3>
              {s.ids.map((id) => <ToolRow key={id} id={id} open={open} />)}
            </li>
          ))}
        </ol>
      </div>

      {/* Phones play the hole down the page. */}
      <div className="mt-9 grid grid-cols-[25%_1fr] sm:hidden">
        <div className="relative -ml-5 min-h-[42rem] overflow-hidden rounded-r-xl">
          <Image src="/v2/hole-air-tall.webp" alt="A golf hole from above, from the tee to the clubhouse" fill sizes="50vw" className="object-cover" />
          <svg aria-hidden viewBox="0 0 100 736" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">
            <path vectorEffect="non-scaling-stroke" d="M50 41Q92 150 48 261M48 261Q92 380 53 497" strokeDasharray=".1 7" />
          </svg>
          {STOPS.map((s) => (
            <span key={s.place} aria-hidden style={{ top: `${s.x}%`, left: `${100 - s.y}%` }} className="absolute right-0 h-px bg-white">
              <span className="absolute left-0 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-white bg-black" />
            </span>
          ))}
        </div>
        <ol className="flex flex-col justify-between pl-5">
          {STOPS.map((s) => (
            <li key={s.place}>
              <h3 className="mb-1 font-brand text-[1.35rem] font-medium leading-tight tracking-tight text-black">{s.place}</h3>
              {s.ids.map((id) => <ToolRow key={id} id={id} open={open} />)}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- 2. Four photos */

/** Tee, fairway, green, turn. Every tool swaps in the photo of it working. */
function FourPhotos({ open }: Props) {
  const [on, setOn] = useState(2);
  const [shown, setShown] = useState<ToolId[]>(STOPS.map((s) => s.ids[0]));
  return (
    <section className="pt-24 sm:pt-40">
      <h2 className={`${H2} mx-auto max-w-[1440px] px-5 sm:px-8`}>{TITLE}</h2>
      <ol className="mt-9 flex snap-x snap-mandatory gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:mt-14 sm:h-[min(46rem,82vh)] sm:overflow-visible sm:px-2 [&::-webkit-scrollbar]:hidden">
        {STOPS.map((s, i) => {
          const wide = on === i;
          return (
            <li
              key={s.place}
              onMouseEnter={() => setOn(i)}
              onFocus={() => setOn(i)}
              className={`relative aspect-[4/5.6] w-[88%] shrink-0 snap-center overflow-hidden rounded-xl bg-[#1b1c1f] transition-[flex-grow] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none sm:aspect-auto sm:w-0 sm:shrink sm:basis-0 ${wide ? "sm:grow-[1.9]" : "sm:grow"}`}
            >
              {s.ids.map((id) => (
                <Image key={id} src={USE[id].src} alt={shown[i] === id ? USE[id].alt : ""} fill sizes="(min-width: 1024px) 45vw, 84vw" style={{ objectPosition: USE[id].pos }} className={`object-cover transition-opacity duration-500 ${shown[i] === id ? "opacity-100" : "opacity-0"}`} />
              ))}
              <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.3),transparent_24%,transparent_55%,rgba(0,0,0,.7))]" />
              <h3 className="absolute left-5 top-5 whitespace-nowrap font-brand text-2xl font-medium tracking-tight text-white sm:left-7 sm:top-6 sm:text-[2rem]">{s.place}</h3>
              <div className="absolute inset-x-3 bottom-3 sm:inset-x-6 sm:bottom-6">
                <div className="flex items-end justify-between gap-x-1 sm:flex-wrap sm:gap-x-4 sm:gap-y-3">
                  <div role="group" aria-label={s.place} className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap">
                    {s.ids.map((id) => {
                      const sel = shown[i] === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={sel}
                          onClick={() => setShown(shown.map((v, k) => (k === i ? id : v)))}
                          className={`h-11 cursor-pointer whitespace-nowrap rounded-full px-4 font-inter text-[15px] font-medium transition-colors ${sel ? "bg-white text-black" : "bg-black/45 text-white hover:bg-black/70"}`}
                        >
                          {nick(id)}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => open(shown[i])}
                    aria-label={`See the ${tool(shown[i]).name.toLowerCase()} open`}
                    className={`inline-flex h-12 cursor-pointer items-center gap-1 whitespace-nowrap font-inter text-sm font-medium sm:text-[15px] text-white underline-offset-4 transition-opacity hover:underline ${wide ? "" : "sm:pointer-events-none sm:absolute sm:opacity-0"}`}
                  >
                    See it open <Chevron />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/* --------------------------------------------------------- 3. Fly the hole */

const hold = (f: number) => {
  const t = Math.min(1, Math.max(0, (f - 0.22) / 0.56));
  return t * t * (3 - 2 * t);
};

/** The picture runs on past the clubhouse, so the last stop can clear the card. */
const HOLE = 2172 / 2752;
/** Drive, approach, then the putt and the walk in. */
const FLIGHT = "M122 369Q450 150 771 384Q1130 130 1466 333L1552 352Q1590 470 1660 445Q1760 372 1890 372L1924 344";
/** How far along that line each stop is. */
const LEGS = [0, 0.3525, 0.728, 1];

/** Scroll and you travel the hole. Each stop puts the photo of the job in your hand. */
function FlyTheHole({ open }: Props) {
  const box = useRef<HTMLElement>(null);
  const air = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLSpanElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [shown, setShown] = useState<ToolId[]>(STOPS.map((s) => s.ids[0]));

  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    const draw = () => {
      raf = 0;
      const b = box.current;
      const a = air.current;
      const line = trail.current;
      if (!b || !a || !line) return;
      const r = b.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      const s = p * 3;
      const i = Math.min(2, Math.floor(s));
      const f = calm.matches ? Math.round(s - i) : hold(s - i);
      const mix = (k: "x") => STOPS[i][k] + (STOPS[i + 1][k] - STOPS[i][k]) * f;
      // Keep the ball in the clear part of the screen: left of the card, or above it.
      const view = a.parentElement!.clientWidth;
      const side = innerWidth >= 1024;
      const clear = side ? card.current!.offsetLeft : view;
      const hole = a.offsetWidth * HOLE;
      const x = Math.min(0, Math.max(clear - hole, view * (side ? 0.34 : 0.5) - (mix("x") / 100) * hole));
      a.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      const len = line.getTotalLength();
      const marks = LEGS.map((m) => m * len);
      const done = marks[i] + (marks[i + 1] - marks[i]) * f;
      const pt = line.getPointAtLength(done);
      line.style.strokeDasharray = `${done} ${len}`;
      if (ball.current) {
        ball.current.style.left = `${(pt.x / 2752) * 100}%`;
        ball.current.style.top = `${(pt.y / 724) * 100}%`;
      }
      setAt(Math.round(i + f));
    };
    const wake = () => { raf ||= requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => { removeEventListener("scroll", wake); removeEventListener("resize", wake); cancelAnimationFrame(raf); };
  }, []);

  const go = (i: number) => {
    const b = box.current;
    if (!b) return;
    scrollTo({ top: b.getBoundingClientRect().top + scrollY + ((b.offsetHeight - innerHeight) * i) / 3 + (i ? 0 : 1), behavior: "smooth" });
  };

  const stop = STOPS[at];
  const id = shown[at];
  return (
    <section ref={box} aria-label={TITLE} className="relative mt-24 h-[330svh] sm:mt-40 sm:h-[380vh]">
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden bg-[#50603c] sm:block">
        <div className="relative h-[38svh] shrink-0 overflow-hidden sm:absolute sm:inset-0 sm:h-auto">
          <div ref={air} className="absolute inset-y-0 left-0 aspect-[2752/724] h-full will-change-transform">
            <Image src="/v2/hole-air-long.webp" alt="A golf hole from above, from the tee to the clubhouse" fill sizes="(min-width: 1024px) 240vw, 320vw" className="max-w-none object-cover" />
            <svg aria-hidden viewBox="0 0 2752 724" className="absolute inset-0 h-full w-full" fill="none" strokeLinecap="round">
              <path ref={trail} d={FLIGHT} stroke="#fff" strokeOpacity=".85" strokeWidth="3" />
            </svg>
            <span ref={ball} aria-hidden className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,.55)] sm:h-5 sm:w-5" />
          </div>
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,16,8,.6),transparent_38%)] sm:bg-[linear-gradient(180deg,rgba(10,16,8,.62),transparent_40%)]" />
        </div>
        <h2 className="absolute left-5 top-5 text-balance font-brand text-[1.75rem] font-medium leading-[1.05] tracking-tight text-white sm:left-8 sm:top-24 sm:max-w-[calc(100%-clamp(22rem,31vw,28rem)-6rem)] sm:text-[clamp(2.5rem,4.2vw,3.75rem)]">{TITLE}</h2>

        <div ref={card} className="relative flex min-h-0 flex-1 flex-col bg-white px-5 pb-[5.75rem] pt-4 sm:absolute sm:right-8 sm:top-1/2 sm:block sm:w-[clamp(22rem,31vw,28rem)] sm:-translate-y-1/2 sm:rounded-2xl sm:p-4 sm:pb-5">
          <div role="group" aria-label="Skip to" className="grid shrink-0 grid-cols-4 gap-1.5">
            {STOPS.map((s, i) => (
              <button key={s.place} type="button" aria-current={at === i} onClick={() => go(i)} className="group cursor-pointer pb-3 pt-1 text-left font-inter text-[13px] sm:text-sm">
                <span className={`block h-1 rounded-full transition-colors ${i <= at ? "bg-black" : "bg-black/15 group-hover:bg-black/40"}`} />
                <span className={`mt-2 block ${at === i ? "font-medium text-black" : "text-zinc-600"}`}>{s.place.split(" ").pop()!.replace(/^./, (c) => c.toUpperCase())}</span>
              </button>
            ))}
          </div>
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-[#eef0f1] sm:h-[min(21rem,40vh)]">
            {STOPS.flatMap((s) => s.ids).map((t) => (
              <Image key={t} src={USE[t].src} alt={t === id ? USE[t].alt : ""} fill sizes="(min-width: 1024px) 28rem, 90vw" style={{ objectPosition: USE[t].pos }} className={`object-cover transition-opacity duration-500 ${t === id ? "opacity-100" : "opacity-0"}`} />
            ))}
            <SeeOpen id={id} open={open} className="absolute! right-3 top-3" />
          </div>
          <div role="group" aria-label={stop.place} className="mt-3 grid shrink-0 grid-cols-2 gap-2 sm:grid-cols-1">
            {stop.ids.map((t) => {
              const sel = t === id;
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={sel}
                  onClick={() => setShown(shown.map((v, k) => (k === at ? t : v)))}
                  className={`flex min-h-13 cursor-pointer items-center rounded-xl px-4 py-2.5 text-left font-inter leading-snug transition-[background-color,box-shadow] ${sel ? "bg-[#eef0f1]" : "shadow-[inset_0_0_0_1px_rgba(17,17,17,.14)] hover:shadow-[inset_0_0_0_1px_rgba(17,17,17,.5)]"}`}
                >
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium leading-tight text-black sm:text-lg">{nick(t)}</span>
                    <span className="hidden text-[15px] text-zinc-600 sm:block">{tool(t).when}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------- 4. What it works on */

/** Where each job sits in the still life, and which side its label goes. */
const THINGS: { id: ToolId; x: number; y: number; at: string }[] = [
  { id: "cleat", x: 21.4, y: 24.7, at: "left-0 top-0 translate-x-5 -translate-y-1/2" },
  { id: "divot", x: 59.6, y: 20, at: "left-0 top-0 -translate-x-1/2 translate-y-9" },
  { id: "brush", x: 79, y: 18, at: "left-0 top-0 -translate-x-1/2 -translate-y-15" },
  { id: "spike", x: 86, y: 25.5, at: "left-0 top-0 -translate-x-1/2 translate-y-7" },
  { id: "marker", x: 87.2, y: 44, at: "left-0 top-0 -translate-x-1/2 translate-y-14" },
  { id: "opener", x: 72.4, y: 62.6, at: "right-0 top-0 -translate-x-5 -translate-y-1/2" },
  { id: "cigar", x: 58, y: 81, at: "left-0 top-0 -translate-x-1/2 -translate-y-14" },
  { id: "clip", x: 29.4, y: 79.6, at: "left-0 top-0 -translate-x-1/2 -translate-y-14" },
];

/** One photo of the actual problems, with V2 in the middle of them. */
function WorksOn({ open }: Props) {
  const wide = useWide();
  const [on, setOn] = useState<ToolId>("cleat");
  const now = THINGS.find((t) => t.id === on)!;
  const row = useRef<HTMLUListElement>(null);
  const raf = useRef(0);

  // Phones: whichever card is centred is the one the photo looks at.
  const follow = () => {
    raf.current ||= requestAnimationFrame(() => {
      raf.current = 0;
      const r = row.current;
      if (!r) return;
      const mid = r.scrollLeft + r.clientWidth / 2;
      const cards = [...r.children] as HTMLElement[];
      const gap = cards.map((c) => Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid));
      setOn(THINGS[gap.indexOf(Math.min(...gap))].id);
    });
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // Phones see a third of the photo at a time, held inside its edges.
  const Z = 2.5;
  const pan = (v: number, size: number) => Math.min(0, Math.max(1 - size, 0.5 - (v / 100) * size)) * 100;
  const frame: CSSProperties = wide ? {} : { width: `${Z * 100}%`, transform: `translate(${pan(now.x, Z) / Z}%, ${pan(now.y, (Z * 2) / 3) / ((Z * 2) / 3)}%)` };

  return (
    <section className={WRAP}>
      <h2 className={H2}>{TITLE}</h2>
      <div className="mt-9 sm:mt-14 sm:grid sm:grid-cols-[minmax(0,117vh)_minmax(14rem,1fr)] sm:items-end sm:gap-10">
      <div className="relative aspect-square overflow-hidden max-sm:-mx-5 sm:aspect-[3/2] sm:rounded-xl">
        <div style={frame} className="absolute left-0 top-0 aspect-[3/2] w-full transition-transform duration-700 ease-[cubic-bezier(.3,.7,.2,1)] motion-reduce:transition-none">
          <Image src="/v2/still-life.webp" alt="V2 on a green, surrounded by a golf shoe, a pitch mark, a muddy wedge, a marked ball, a bottle, a cigar and a belt" fill sizes="(min-width: 1440px) 1376px, (min-width: 1024px) 100vw, 250vw" className="object-cover" />
          <svg aria-hidden viewBox="0 0 150 100" className="absolute inset-0 h-full w-full">
            <line key={on} x1="75.4" y1="48.6" x2={now.x * 1.5} y2={now.y} pathLength={1} stroke="#fff" strokeWidth={wide ? 0.16 : 0.32} strokeDasharray="1" className="motion-safe:animate-[v2-draw_.45s_ease-out]" />
          </svg>
          <style href="v2-draw" precedence="default">{"@keyframes v2-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}"}</style>
          {THINGS.map((t) => {
            const sel = t.id === on;
            return (
              <div key={t.id} style={{ left: `${t.x}%`, top: `${t.y}%` }} className={`absolute ${sel ? "z-10" : ""}`}>
                <span aria-hidden className={`absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_1px_6px_rgba(0,0,0,.5)] transition-colors ${sel ? "bg-accent" : "bg-black"}`} />
                <button
                  type="button"
                  aria-pressed={sel}
                  onMouseEnter={() => setOn(t.id)}
                  onFocus={() => setOn(t.id)}
                  onClick={() => open(t.id)}
                  className={`absolute hidden h-11 cursor-pointer items-center whitespace-nowrap rounded-full px-4 font-inter text-[15px] font-medium shadow-[0_2px_10px_rgba(0,0,0,.25)] transition-colors sm:flex ${t.at} ${sel ? "bg-black text-white" : "bg-white text-black"}`}
                >
                  {nick(t.id)}
                </button>
              </div>
            );
          })}
        </div>
      </div>
      <div aria-live="polite" className="hidden sm:block">
        <div key={on} className="hero-rise [animation-duration:.4s]!">
          <Image src={USE[on].src} alt={USE[on].alt} width={1122} height={1402} sizes="22rem" className="aspect-[4/5] w-full max-w-[17rem] rounded-xl object-cover" />
          <p className="mt-5 text-balance font-brand text-[1.75rem] font-medium leading-tight tracking-tight text-black">{tool(on).when}</p>
          <p className="mt-2 font-inter text-lg text-zinc-600">{nick(on)}</p>
        </div>
        <SeeOpen id={on} open={open} className="mt-6 bg-black! text-white! hover:bg-zinc-800!" />
      </div>
      </div>
      <ul ref={row} onScroll={follow} className="relative -mx-5 mt-4 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-[11%] [scrollbar-width:none] sm:hidden [&::-webkit-scrollbar]:hidden">
        {THINGS.map((t) => (
          <li key={t.id} className={`w-full shrink-0 snap-center rounded-2xl p-4 transition-colors ${t.id === on ? "bg-[#eef0f1]" : "bg-[#f6f7f7]"}`}>
            <div className="flex items-center gap-3">
              <Close id={t.id} className="h-16 w-16" />
              <p className="font-inter leading-snug">
                <span className="block text-lg font-medium text-black">{nick(t.id)}</span>
                <span className="block text-[15px] text-zinc-600">{tool(t.id).when}</span>
              </p>
            </div>
            <SeeOpen id={t.id} open={open} className="mt-4 w-full justify-center" />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* -------------------------------------------------------- 5. Yardage book */

const PINS: { id: ToolId; x: number; y: number }[] = [
  { id: "cleat", x: 7.9, y: 50 },
  { id: "clip", x: 15.6, y: 50 },
  { id: "brush", x: 39.5, y: 53 },
  { id: "spike", x: 58.4, y: 59.5 },
  { id: "divot", x: 68.6, y: 47 },
  { id: "marker", x: 73.4, y: 53 },
  { id: "opener", x: 87.2, y: 41.5 },
  { id: "cigar", x: 87.2, y: 54.5 },
];
const PAPER = "#f9f1e5";
const FADE = "linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent),linear-gradient(180deg,transparent,#000 8%,#000 92%,transparent)";

/** A page out of a yardage book. The numbers on the hole are the key underneath. */
function YardageBook({ open }: Props) {
  const [on, setOn] = useState<ToolId | null>(null);
  const page = useRef<HTMLDivElement>(null);
  const show = (id: ToolId) => {
    setOn(id);
    const p = page.current;
    if (!p || p.scrollWidth <= p.clientWidth) return;
    const x = (PINS.find((k) => k.id === id)!.x / 100) * p.scrollWidth;
    p.scrollTo({ left: x - p.clientWidth / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  return (
    <section style={{ backgroundColor: PAPER }} className="mt-24 py-16 sm:mt-40 sm:py-28">
      <h2 className={`${H2} mx-auto max-w-[1440px] px-5 sm:px-8`}>{TITLE}</h2>
      <div ref={page} className="mx-auto mt-4 max-w-[1560px] overflow-x-auto overscroll-x-contain [scrollbar-width:none] sm:mt-2 [&::-webkit-scrollbar]:hidden">
        <div className="relative aspect-[3/1] h-[19rem] sm:h-auto sm:w-full">
          <Image src="/v2/hole-book.webp" alt="A golf hole painted the way a yardage book draws it, from the tee to the clubhouse" fill sizes="(min-width: 1024px) 100vw, 260vw" style={{ maskImage: FADE, maskComposite: "intersect" }} className="max-w-none object-cover" />
          {PINS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-label={`${i + 1}: ${nick(p.id)}`}
              onMouseEnter={() => setOn(p.id)}
              onMouseLeave={() => setOn(null)}
              onClick={() => show(p.id)}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              className="absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center"
            >
              <span className={`grid h-7 w-7 place-items-center rounded-full border-2 border-white font-inter text-sm font-medium leading-none text-white transition-[transform,background-color] duration-200 motion-reduce:transition-none sm:h-8 sm:w-8 sm:text-base ${on === p.id ? "scale-[1.3] bg-accent" : "bg-black"}`}>{i + 1}</span>
            </button>
          ))}
        </div>
      </div>
      <ol className="mx-auto mt-4 grid max-w-[1440px] px-5 sm:mt-0 sm:grid-flow-col sm:grid-cols-4 sm:grid-rows-2 sm:gap-x-8 sm:px-8">
        {PINS.map((p, i) => (
          <li key={p.id} className="border-t border-black/20">
            <button
              type="button"
              onMouseEnter={() => setOn(p.id)}
              onMouseLeave={() => setOn(null)}
              onFocus={() => show(p.id)}
              onClick={() => open(p.id)}
              className="group flex w-full cursor-pointer items-center gap-4 py-3.5 text-left font-inter leading-snug sm:items-baseline sm:gap-3 sm:py-5"
            >
              <span className={`w-5 shrink-0 text-base font-medium tabular-nums ${on === p.id ? "text-accent" : "text-black"}`}>{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[17px] font-medium text-black underline-offset-4 group-hover:underline sm:text-lg">{nick(p.id)}</span>
                <span className="block text-[15px] text-zinc-700">{tool(p.id).when}</span>
              </span>
              <Chevron className="shrink-0 sm:hidden" />
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** `photos` marks a draft that already shows the tools at work, so the page doesn't do it twice. */
export const EIGHT_DRAFTS: { name: string; Section: ComponentType<Props>; photos?: boolean }[] = [
  { name: "From above", Section: FromAbove },
  { name: "Four photos", Section: FourPhotos, photos: true },
  { name: "Fly the hole", Section: FlyTheHole, photos: true },
  { name: "What it works on", Section: WorksOn },
  { name: "Yardage book", Section: YardageBook },
];
