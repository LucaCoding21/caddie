"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useBuild } from "@/components/v2/build";
import type { Pose, ToolState, V2Engine } from "@/components/v2/engine";
import { Engraving, PreviewNote, PreorderBar, PreorderButton, Swatches, V2Faq } from "@/components/v2/parts";
import V2Shell from "@/components/v2/shell";
import Tool3D from "@/components/v2/tool-3d";
import { V2_STEPS, V2_SWAPS, V2_TOOLS, type ToolId } from "@/lib/v2";

/* One canvas, five beats. Scroll scrubs the parts and camera between the keys
   below; `phase` only switches the words. The last beat hands over control. */

type Key = { at: number; state: Partial<ToolState>; pose: Omit<Pose, "roll"> };
const FAN = { opener: 0.66, divot: 1, brush: 0.9, cleat: 1, cigar: 0.82, clip: 0.56 };
const KEYS: Key[] = [
  { at: 0, state: {}, pose: { yaw: -18, pitch: 14, x: 0, y: 0, hw: 62 } },
  { at: 0.06, state: {}, pose: { yaw: -18, pitch: 14, x: 0, y: 0, hw: 62 } },
  { at: 0.2, state: FAN, pose: { yaw: -8, pitch: 14, x: 1, y: -8, hw: 104 } },
  { at: 0.34, state: FAN, pose: { yaw: -4, pitch: 14, x: 1, y: -8, hw: 104 } },
  { at: 0.42, state: {}, pose: { yaw: -30, pitch: 18, x: 0, y: 0, hw: 80 } },
  { at: 0.55, state: { explode: 1 }, pose: { yaw: -44, pitch: 22, x: 0, y: 0, hw: 116 } },
  { at: 0.66, state: { explode: 1 }, pose: { yaw: -56, pitch: 18, x: 0, y: 0, hw: 116 } },
  { at: 0.77, state: {}, pose: { yaw: 0, pitch: 0, x: 0, y: 0, hw: 84 } },
  { at: 0.88, state: {}, pose: { yaw: 0, pitch: 0, x: 0, y: 0, hw: 84 } },
];
const PHASES = [0.08, 0.37, 0.69, 0.89];
/** Half-width of the frame at the size comparison, in mm. V1 is sized from it. */
const SIZE_HW = 84;
/** The front face sits nearer the camera than the frame plane, so it draws a touch larger. */
const NEAR = 1.035;

const ease = (t: number) => t * t * (3 - 2 * t);
function sample(p: number) {
  let i = KEYS.findIndex((k) => k.at > p);
  if (i < 0) i = KEYS.length;
  const a = KEYS[Math.max(0, i - 1)];
  const b = KEYS[Math.min(KEYS.length - 1, i)];
  const t = b.at === a.at ? 0 : ease(Math.min(1, (p - a.at) / (b.at - a.at)));
  const state: Partial<ToolState> = {};
  for (const k of new Set([...Object.keys(a.state), ...Object.keys(b.state)]) as Set<keyof ToolState>) {
    const from = a.state[k] ?? 0;
    state[k] = from + ((b.state[k] ?? 0) - from) * t;
  }
  const pose = {} as Pose;
  for (const k of ["yaw", "pitch", "x", "y", "hw"] as const) pose[k] = a.pose[k] + (b.pose[k] - a.pose[k]) * t;
  return { state, pose };
}

/** Where each callout sits, in percent of the frame, and which way it reads. */
const LABELS: Record<ToolId, { x: number; y: number; end?: boolean }> = {
  cleat: { x: 17, y: 31, end: true },
  cigar: { x: 10, y: 74, end: true },
  clip: { x: 38, y: 82, end: true },
  marker: { x: 61, y: 23 },
  divot: { x: 83, y: 28 },
  brush: { x: 90, y: 42 },
  spike: { x: 84, y: 72 },
  opener: { x: 64, y: 84 },
};

const wide = "(min-width: 64rem)";
const useWide = () =>
  useSyncExternalStore(
    (cb) => { const m = matchMedia(wide); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia(wide).matches,
    () => true
  );

export default function Reveal() {
  return (
    <V2Shell draft="reveal" dark>
      <Film />
      <After />
    </V2Shell>
  );
}

function Film() {
  const film = useRef<HTMLElement>(null);
  const cta = useRef<HTMLButtonElement>(null);
  const lines = useRef<Partial<Record<ToolId, SVGLineElement | null>>>({});
  const engine = useRef<V2Engine | null>(null);
  const [phase, setPhase] = useState(0);
  const { action, setAction, toggle } = useBuild();
  const isWide = useWide();
  const last = phase === 4;

  const scrub = useCallback(() => {
    const el = film.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    const next = PHASES.filter((x) => p >= x).length;
    setPhase(next);
    if (next < 4) {
      const s = sample(p);
      engine.current?.drive(s.state, s.pose);
    }
  }, []);

  useEffect(() => {
    let raf = 0;
    const on = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; scrub(); }); };
    on();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [scrub]);

  // Leaving the last beat folds everything back up for the film.
  useEffect(() => {
    if (!last) setAction(null);
  }, [last, setAction]);

  const ready = useCallback((e: V2Engine | null) => {
    engine.current = e;
    if (!e) return;
    e.onFrame = (n) => {
      for (const t of V2_TOOLS) {
        const line = lines.current[t.id];
        const a = line && n.anchor(t.id);
        if (!line || !a) continue;
        line.setAttribute("x2", String(a.x));
        line.setAttribute("y2", String(a.y));
      }
    };
    scrub();
  }, [scrub]);

  // The subject steps aside for the words: up on a phone, left at the end on desktop.
  const shift: [number, number] = isWide
    ? ([[0, 0.12], [0, -0.03], [-0.07, 0.1], [0, -0.13], [0.17, 0.02]] as [number, number][])[phase]
    : ([[0, 0.17], [0, 0.12], [0, 0.05], [0, -0.06], [0, 0.25]] as [number, number][])[phase];

  const detail = [...V2_TOOLS, ...V2_SWAPS].find((t) => t.id === action);

  return (
    <section ref={film} data-nav-dark className="relative h-[640svh] bg-[#0b0b0d] text-white">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,#24262b,transparent)]" />

        {/* 4. The original, at the same scale as the live tool beneath it. */}
        <div
          aria-hidden={phase !== 3}
          className={`absolute left-1/2 top-[15%] -translate-x-1/2 transition-opacity duration-500 sm:top-[13%] ${phase === 3 ? "opacity-100" : "opacity-0"}`}
          style={{ width: `calc(min(100vw, 190svh) * ${(127 * NEAR) / (2 * SIZE_HW)})` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/v2/v1-blue.webp" alt="The original Caddie Companion, folded" width={1041} height={269} className="h-auto w-full brightness-90 saturate-[.85]" />
          <Rule label="The original, 5 in" />
        </div>
        <div
          aria-hidden={phase !== 3}
          className={`absolute left-1/2 top-[68%] -translate-x-1/2 transition-opacity delay-150 duration-500 sm:top-[77%] ${phase === 3 ? "opacity-100" : "opacity-0"}`}
          style={{ width: `calc(min(100vw, 190svh) * ${(95 * NEAR) / (2 * SIZE_HW)})` }}
        >
          <Rule label="V2, 3.74 in" />
        </div>

        <Tool3D
          poster="/v2/poster-dark.webp"
          interactive={last}
          rest={{ yaw: -14, pitch: 12, hw: isWide ? 66 : 60 }}
          zoom={last && isWide ? 1.35 : 1}
          shift={shift}
          onEngine={ready}
          className="absolute inset-0"
        />

        {/* 1. Hero */}
        <Beat on={phase === 0} className="inset-x-5 bottom-28 sm:inset-x-8 sm:bottom-10 sm:flex sm:items-end sm:justify-between sm:gap-10">
          <h1 className="font-brand text-[2.6rem] font-bold uppercase leading-[0.95] tracking-tight sm:whitespace-nowrap sm:text-[clamp(3.5rem,6.3vw,8rem)]">
            Half the size.
            <br />
            Two more tools.
          </h1>
          <div className="mt-5 shrink-0 sm:mt-0 sm:w-72 sm:pb-3">
            <p className="font-inter text-lg leading-snug text-white/80">
              Caddie Companion V2. Eight golf tools in 3.74 inches.
            </p>
            <PreorderButton variant="white" className="mt-5 hidden h-14 w-full text-lg sm:inline-flex" />
            <PreviewNote className="mt-3 text-white/65" />
          </div>
        </Beat>

        {/* 2. Fan */}
        <div aria-hidden className={`pointer-events-none absolute inset-0 hidden transition-opacity duration-500 sm:block ${phase === 1 ? "opacity-100" : "opacity-0"}`}>
          <svg className="absolute inset-0 h-full w-full">
            {V2_TOOLS.map((t) => (
              <line
                key={t.id}
                ref={(el) => { lines.current[t.id] = el; }}
                x1={`${LABELS[t.id].x + (LABELS[t.id].end ? 0.7 : -0.7)}%`}
                y1={`${LABELS[t.id].y}%`}
                stroke="#fff"
                strokeOpacity={0.45}
              />
            ))}
          </svg>
          {V2_TOOLS.map((t) => (
            <span
              key={t.id}
              className={`absolute -translate-y-1/2 whitespace-nowrap font-inter text-lg font-medium ${LABELS[t.id].end ? "-translate-x-full" : ""}`}
              style={{ left: `${LABELS[t.id].x}%`, top: `${LABELS[t.id].y}%` }}
            >
              {t.name}
            </span>
          ))}
        </div>
        <Beat on={phase === 1} className="inset-x-5 bottom-28 sm:inset-x-8 sm:bottom-auto sm:top-28">
          <h2 className="font-brand text-4xl font-medium leading-[1.05] tracking-tight sm:text-5xl">All eight, open</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 font-inter text-[15px] text-white/85 sm:sr-only">
            {V2_TOOLS.map((t) => <li key={t.id}>{t.name}</li>)}
          </ul>
        </Beat>

        {/* 3. Apart */}
        <Beat on={phase === 2} className="inset-x-5 bottom-28 sm:inset-x-auto sm:bottom-12 sm:left-8 sm:max-w-xl">
          <h2 className="font-brand text-4xl font-medium leading-[1.05] tracking-tight sm:text-6xl">Two bolts and a few magnets</h2>
          <p className="mt-4 max-w-md font-inter text-lg leading-snug text-white/80">
            The tools turn on a bolt at each end. The flag and marker lift off by hand.
          </p>
        </Beat>

        {/* 4. Size */}
        <Beat on={phase === 3} className="inset-x-5 bottom-28 text-center sm:bottom-8">
          <h2 className="sr-only">Size against the original</h2>
          <p className="font-inter text-lg leading-snug text-white/80">About half the bulk. We left out the knife and the Torx driver.</p>
        </Beat>

        {/* 5. Yours */}
        <Beat on={last} className="inset-x-0 bottom-0 px-5 pb-6 sm:inset-x-auto sm:bottom-auto sm:right-[5vw] sm:top-1/2 sm:w-[25rem] sm:-translate-y-1/2 sm:px-0 sm:pb-0">
          <h2 className="font-brand text-3xl font-medium leading-[1.05] tracking-tight sm:text-6xl">Make it yours</h2>
          <div className="mt-4 flex justify-between gap-x-6 sm:mt-9 sm:justify-start sm:gap-x-8">
            <Swatches part="flag" dark />
            <Swatches part="panel" dark />
          </div>
          <Engraving dark className="mt-3 sm:mt-6" label="Engrave the flag" />
          <ToolPicker action={action} toggle={toggle} />
          <p aria-live="polite" className="mt-2 hidden min-h-12 font-inter text-[15px] leading-snug text-white/75 sm:block">
            {detail ? detail.how : "Drag the tool to turn it. Tap a part to open it."}
          </p>
          <PreorderButton innerRef={cta} variant="white" className="mt-4 h-14 w-full text-lg" />
          <p className="mt-3 text-center font-inter text-[15px] text-white/70 sm:text-left">Refundable until you order. Design preview.</p>
        </Beat>
      </div>
      <PreorderBar after={cta} force={phase > 0 && phase < 4} />
    </section>
  );
}

function Beat({ on, className, children }: { on: boolean; className: string; children: ReactNode }) {
  return (
    <div
      inert={!on}
      className={`absolute transition-opacity motion-reduce:transition-none ${on ? "opacity-100 delay-200 duration-500" : "pointer-events-none opacity-0 duration-200"} ${className}`}
    >
      {children}
    </div>
  );
}

function Rule({ label }: { label: string }) {
  return (
    <div>
      <div aria-hidden className="mt-4 h-2 border-x border-b border-white/45" />
      <p className="mt-2 text-center font-inter text-[15px] tabular-nums text-white/85">{label}</p>
    </div>
  );
}

function ToolPicker({ action, toggle }: { action: string | null; toggle: (a: ToolId) => void }) {
  return (
    <div className="-mx-5 mt-4 flex gap-1.5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:mt-6 sm:flex-wrap sm:px-0">
      {[...V2_TOOLS, ...V2_SWAPS].map((t) => (
        <button
          key={t.id}
          type="button"
          aria-pressed={action === t.id}
          onClick={() => toggle(t.id as ToolId)}
          className={`h-11 shrink-0 cursor-pointer rounded-lg border px-3 font-inter text-[15px] transition-colors sm:h-9 sm:text-sm ${
            action === t.id ? "border-white bg-white text-black" : "border-white/25 text-white hover:border-white"
          }`}
        >
          {t.name}
        </button>
      ))}
    </div>
  );
}

function After() {
  return (
    <>
      <section className="grid gap-2 bg-white px-2 pt-2 sm:grid-cols-[1.25fr_1fr]">
        <Image src="/v2/photo-brush.webp" alt="V2's brush cleaning a muddy wedge" width={1122} height={1402} sizes="(min-width: 1024px) 55vw, 100vw" className="h-full w-full rounded-lg object-cover sm:max-h-[62rem]" />
        <div className="grid gap-2">
          <Image src="/v2/photo-divot.webp" alt="V2's fork repairing a pitch mark" width={1122} height={1402} sizes="(min-width: 1024px) 45vw, 100vw" className="h-full w-full rounded-lg object-cover sm:max-h-[30.7rem]" />
          <Image src="/v2/photo-pocket.webp" alt="V2 sliding into a pocket" width={1122} height={1402} sizes="(min-width: 1024px) 45vw, 100vw" className="h-full w-full rounded-lg object-cover object-[50%_40%] sm:max-h-[30.7rem]" />
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 sm:py-40">
        <h2 className="max-w-4xl font-brand text-4xl font-medium leading-[1.05] tracking-tight text-black sm:text-7xl">
          It isn&apos;t finished. $1 holds your place until it is.
        </h2>
        <ol className="mt-12 grid gap-10 sm:mt-20 sm:grid-cols-3 sm:gap-12">
          {V2_STEPS.map((s) => (
            <li key={s.title} className="border-t border-black pt-5">
              <h3 className="font-inter text-xl font-medium text-black">{s.title}</h3>
              <p className="mt-2 max-w-sm font-inter text-[17px] leading-relaxed text-zinc-600">{s.body}</p>
            </li>
          ))}
        </ol>
        <PreorderButton className="mt-12 h-14 w-full text-lg sm:w-auto sm:!px-10" />
        <V2Faq className="mt-24 sm:mt-36" />
      </section>
    </>
  );
}
