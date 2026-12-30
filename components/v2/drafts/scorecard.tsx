"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useBuild } from "@/components/v2/build";
import { Engraving, PreviewNote, PreorderBar, PreorderButton, Swatches, V2Faq } from "@/components/v2/parts";
import V2Shell from "@/components/v2/shell";
import Tool3D from "@/components/v2/tool-3d";
import { TrueScale } from "@/components/v2/true-scale";
import { V2_SPECS, V2_STEPS, V2_SWAPS, V2_TOOLS, type ActionId } from "@/lib/v2";

// Eight tools make eight holes. The ninth is the flag itself.
const HOLES: { id: ActionId; lie: string; tool: string; how: string }[] = [
  ...V2_TOOLS.map((t) => ({ id: t.id as ActionId, lie: t.when, tool: t.name, how: t.how })),
  { id: "flag", lie: "You want a different flag in", tool: "Pull the flag", how: V2_SWAPS[0].how },
];

export default function Scorecard() {
  return (
    <V2Shell draft="scorecard" dark>
      <Hero />
      <Moments />
      <LocalRules />
      <SignOff />
    </V2Shell>
  );
}

function Turf({ className = "", priority = false }: { className?: string; priority?: boolean }) {
  return (
    <div aria-hidden className={`absolute inset-0 overflow-hidden bg-[#30491f] ${className}`}>
      {/* Scaled from the far corner so the ball in the photo stays out of frame. */}
      <Image
        src="/v2/photo-turf.webp"
        alt=""
        fill
        preload={priority}
        sizes="120vw"
        className="origin-bottom-right scale-[1.22] object-cover"
      />
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_60%_40%,transparent_35%,rgba(6,12,4,.55))]" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/10 to-transparent" />
    </div>
  );
}

function Hero() {
  const { action, setAction, toggle, engraving } = useBuild();
  const cta = useRef<HTMLButtonElement>(null);
  const demo = useRef(0);
  const now = HOLES.find((h) => h.id === action) ?? null;
  const brush = action === "brush" || action === "newbrush" || action === "spike";

  // Play the first hole once so it's obvious what the card does.
  useEffect(() => () => clearTimeout(demo.current), []);
  const choose = (id: ActionId) => {
    clearTimeout(demo.current);
    toggle(id);
  };

  return (
    <section data-nav-dark className="relative">
      {/* Phones: this stays put while the card slides beneath, so the tool is
          always in view as you tap. Desktop: it's the ground the card lies on. */}
      <div className="sticky -top-14 z-20 h-[23.5rem] overflow-hidden sm:absolute sm:inset-0 sm:z-0 sm:h-auto">
        <Turf priority />
        <Tool3D
          poster="/v2/poster-turf.webp"
          options={{ light: true, ground: 0.62 }}
          rest={{ yaw: -8, pitch: 16, x: 2, y: 0, hw: 66, roll: 9 }}
          onEngine={(e) => {
            if (e) demo.current = window.setTimeout(() => setAction("divot"), 1400);
          }}
          className={`absolute inset-x-0 bottom-0 top-36 sm:bottom-[19rem] sm:left-[27%] sm:top-12 ${
            action === "spike" ? "sm:[mask-image:linear-gradient(90deg,transparent,#000_16%)]" : ""
          }`}
        />
        <div className="pointer-events-none absolute inset-x-5 top-[4.75rem] text-white sm:left-8 sm:right-auto sm:top-[14%]">
          <h1 className="font-brand text-[2rem] font-medium leading-[1.02] tracking-tight sm:text-[clamp(2.75rem,min(5vw,8svh),5.5rem)]">
            One tool <br className="hidden sm:block" />
            for all nine
          </h1>
          <p className="mt-6 hidden max-w-sm font-inter text-xl leading-snug sm:[@media(min-height:50rem)]:block">
            Caddie Companion V2 folds eight golf tools into 3.74 inches. Pick a hole and see what
            comes out.
          </p>
          <p aria-live="polite" className="mt-1.5 min-h-12 font-inter text-[15px] leading-snug sm:mt-6 sm:max-w-[17rem] sm:text-balance sm:text-[17px]">
            {now ? (
              <><span className="font-medium">{now.tool}.</span> <span className="text-white/85">{now.how}</span></>
            ) : action === "newbrush" ? (
              <span>{V2_SWAPS[1].how}</span>
            ) : (
              <span className="sm:hidden">Eight golf tools in 3.74 inches. Pick a hole.</span>
            )}
          </p>
          {brush && (
            <button
              type="button"
              onClick={() => setAction(action === "newbrush" ? "brush" : "newbrush")}
              className="pointer-events-auto mt-1 hidden h-11 cursor-pointer font-inter text-[17px] font-medium underline underline-offset-4 sm:block"
            >
              {action === "newbrush" ? "Put the brush back" : "Take the brush head off"}
            </button>
          )}
        </div>
      </div>

      <div className="relative z-10 sm:flex sm:min-h-[max(100svh,42rem)] sm:flex-col sm:justify-end sm:px-8 sm:pb-8">
        <div className="bg-white text-black sm:mx-auto sm:w-full sm:max-w-[1360px] sm:rounded-[4px] sm:shadow-[0_2px_3px_rgba(0,0,0,.3),0_30px_50px_-12px_rgba(0,0,0,.6)]">
          {/* Holes: rows on a phone, columns on a wide card. */}
          <div className="sm:grid sm:grid-cols-[5.5rem_repeat(9,minmax(0,1fr))]">
            <div aria-hidden className="hidden font-inter text-[13px] font-medium text-zinc-600 sm:block">
              <div className="flex h-14 items-center border-b border-r border-black/15 px-4">Hole</div>
              <div className="flex h-[4.5rem] items-center border-b border-r border-black/15 px-4">Lie</div>
              <div className="flex h-14 items-center border-r border-black/15 px-4">Tool</div>
            </div>
            {HOLES.map((h, i) => {
              const on = action === h.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => choose(h.id)}
                  className={`group grid w-full cursor-pointer grid-cols-[4.25rem_1fr] grid-rows-[auto_auto] items-center border-b border-black/15 py-2.5 text-left transition-colors sm:block sm:border-b-0 sm:py-0 sm:text-center ${
                    i < 8 ? "sm:border-r" : ""
                  } ${on ? "bg-[#edf1fa]" : "hover:bg-zinc-50"}`}
                >
                  <span className="relative row-span-2 grid place-items-center sm:h-14 sm:border-b sm:border-black/15">
                    <span className="font-inter text-2xl font-medium tabular-nums sm:text-[1.6rem]">{i + 1}</span>
                    <Birdie on={on} />
                  </span>
                  <span className="order-3 pr-4 font-inter text-[15px] leading-snug text-zinc-600 sm:flex sm:h-[4.5rem] sm:items-center sm:justify-center sm:border-b sm:border-black/15 sm:px-2 sm:text-[13px]">
                    {h.lie}
                  </span>
                  <span className="order-2 pr-4 font-inter text-[17px] font-medium leading-tight sm:flex sm:h-14 sm:items-center sm:justify-center sm:px-2 sm:text-[14px]">
                    {h.tool}
                  </span>
                </button>
              );
            })}
          </div>

          {/* The player's line. Fill it in and you've built your V2. */}
          <div className="grid gap-5 border-black/60 px-5 pb-8 pt-7 sm:grid-cols-[minmax(0,1.35fr)_auto_auto_minmax(max-content,1.25fr)] sm:items-end sm:gap-[clamp(1rem,2.2vw,2rem)] sm:border-t sm:px-4 sm:py-4">
            <Engraving label="Player" placeholder="Name, engraved on your flag" />
            <Swatches part="flag" label="Tees" valueText={(c) => `${c} flag`} />
            <Swatches part="panel" label="Bag" valueText={(c) => `${c} panels`} />
            <div className="mt-2 border-t border-black/15 pt-5 sm:mt-0 sm:flex sm:items-center sm:justify-between sm:gap-[clamp(.75rem,1.4vw,1.25rem)] sm:border-l sm:border-t-0 sm:pl-[clamp(.75rem,1.7vw,1.5rem)] sm:pt-0">
              <p className="mb-4 flex items-baseline gap-3 font-inter leading-tight sm:mb-0 sm:block">
                <span className="whitespace-nowrap text-2xl font-medium tabular-nums">Total $1</span>
                <span className="block text-[15px] text-zinc-600 sm:text-[13px]">Refundable</span>
              </p>
              <PreorderButton innerRef={cta} className="h-14 w-full whitespace-nowrap !px-5 text-lg sm:h-12 sm:w-auto sm:flex-1 sm:!px-3 sm:text-base">
                Reserve {engraving.trim() ? "this one" : "yours"} for $1
              </PreorderButton>
            </div>
          </div>
        </div>
        <PreviewNote className="hidden pt-4 text-center text-white/85 sm:block" />
      </div>
      <PreorderBar after={cta} />
    </section>
  );
}

/** A birdie gets a circle. Drawn, not stamped. */
function Birdie({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden className="pointer-events-none absolute h-12 w-12 sm:h-[3.1rem] sm:w-[3.1rem]">
      <path
        d="M38 7C24 2 8 12 6 28c-2 15 10 27 25 26 14-1 24-12 23-26C53 15 42 5 27 7"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.6"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={on ? 0 : 1}
        opacity={on ? 1 : 0}
        className="transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none"
      />
    </svg>
  );
}

function Moments() {
  const shots = [
    { src: "/v2/photo-divot.webp", alt: "V2's fork lifting a pitch mark beside a ball", line: "Hole 1. The fork slides straight out of the end." },
    { src: "/v2/photo-brush.webp", alt: "V2's brush working mud out of a wedge", line: "Hole 3. The arm locks, so you can lean on it." },
  ];
  return (
    <section className="grid sm:grid-cols-2">
      {shots.map((s) => (
        <figure key={s.src} className="relative">
          <Image src={s.src} alt={s.alt} width={1122} height={1402} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/5] w-full object-cover sm:aspect-square" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/65 to-transparent" />
          <figcaption className="absolute inset-x-5 bottom-6 font-inter text-xl font-medium text-white sm:inset-x-8 sm:bottom-8 sm:text-2xl">{s.line}</figcaption>
        </figure>
      ))}
    </section>
  );
}

/** The back of the card. */
function LocalRules() {
  const { v1, v2 } = V2_SPECS;
  const yards: [string, string, string][] = [
    ["Length", `${v1.long} in`, `${v2.long} in`],
    ["Height", `${v1.tall} in`, `${v2.tall} in`],
    ["Weight", v1.weight, v2.weight],
    ["Tools", String(v1.tools), String(v2.tools)],
    ["Knife and Torx driver", "Yes", "No"],
    ["Cigar cutter, cleat wrench, clip", "No", "Yes"],
    ["Flag you can swap and engrave", "No", "Yes"],
  ];
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 sm:py-40">
      <div className="grid gap-x-20 gap-y-24 sm:grid-cols-2">
        <div>
          <h2 className="font-brand text-4xl font-medium leading-[1.05] tracking-tight sm:text-6xl">Local rules</h2>
          <ol className="mt-10 border-t border-black">
            {V2_STEPS.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[3rem_1fr] border-b border-black/15 py-6">
                <span className="font-inter text-xl font-medium tabular-nums">{i + 1}</span>
                <div>
                  <h3 className="font-inter text-xl font-medium">{s.title}</h3>
                  <p className="mt-1.5 max-w-md font-inter text-[17px] leading-relaxed text-zinc-600">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h2 className="font-brand text-4xl font-medium leading-[1.05] tracking-tight sm:text-6xl">Yardages</h2>
          <table className="mt-10 w-full border-t border-black text-left font-inter text-[15px] sm:text-[17px]">
            <thead>
              <tr className="border-b border-black/15">
                <td />
                <th scope="col" className="py-3.5 pr-4 font-medium text-zinc-600">Original</th>
                <th scope="col" className="w-[26%] py-3.5 font-medium">V2</th>
              </tr>
            </thead>
            <tbody>
              {yards.map(([k, a, b]) => (
                <tr key={k} className="border-b border-black/15">
                  <th scope="row" className="py-3.5 pr-4 font-normal text-zinc-600">{k}</th>
                  <td className="py-3.5 pr-2 tabular-nums text-zinc-600">{a}</td>
                  <td className="py-3.5 font-medium tabular-nums">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 font-inter text-[15px] text-zinc-600">V2&apos;s size and weight are design targets.</p>
        </div>
      </div>

      <TrueScale className="mx-auto mt-28 max-w-4xl sm:mt-40" />

      <div className="mt-28 sm:mt-40 sm:grid sm:grid-cols-[1fr_1.9fr] sm:gap-16">
        <h2 className="font-brand text-3xl font-medium tracking-tight sm:text-4xl">Rulings</h2>
        <V2Faq className="mt-8 sm:mt-0" />
      </div>
    </section>
  );
}

function SignOff() {
  const { flag, panel, engraving } = useBuild();
  return (
    <section data-nav-dark className="relative flex min-h-[70svh] items-center overflow-hidden px-5 py-24 text-white sm:px-8">
      <Turf />
      <div className="relative">
        <h2 className="font-brand text-5xl font-medium leading-[1.02] tracking-tight sm:text-8xl">Sign your card</h2>
        <p className="mt-5 max-w-md font-inter text-xl leading-snug">
          {flag} flag, {panel.toLowerCase()} panels{engraving.trim() ? `, engraved “${engraving.trim()}”` : ""}. $1 holds it, and
          you can have the $1 back until you order.
        </p>
        <PreorderButton variant="white" className="mt-8 h-14 !px-8 text-lg" />
      </div>
    </section>
  );
}
