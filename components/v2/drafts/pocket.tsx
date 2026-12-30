"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useBuild } from "@/components/v2/build";
import { Engraving, PreviewNote, PreorderBar, PreorderButton, Swatches, V2Faq } from "@/components/v2/parts";
import V2Shell from "@/components/v2/shell";
import Tool3D from "@/components/v2/tool-3d";
import { TrueScale } from "@/components/v2/true-scale";
import { V2_STEPS, V2_SWAPS, V2_TOOLS, type ActionId } from "@/lib/v2";

/** Each photo and what the live tool does while it's on screen. */
const MOMENTS: { src: string; alt: string; action: ActionId | null; title: string; body: string }[] = [
  {
    src: "/v2/photo-divot.webp",
    alt: "V2's divot fork lifting a pitch mark beside a golf ball",
    action: "divot",
    title: "Your approach left a dent",
    body: "Push the button on the spine and the fork slides straight out. Fix it and move on.",
  },
  {
    src: "/v2/photo-brush.webp",
    alt: "V2's brush cleaning mud from the grooves of a wedge",
    action: "brush",
    title: "There's mud on your wedge",
    body: "The brush springs out and locks. When the head wears down, slide it off and click on another.",
  },
  {
    src: "/v2/photo-bag.webp",
    alt: "V2 clipped to the pocket of a canvas golf bag",
    action: "clip",
    title: "You'd rather not dig for it",
    body: "Clip it to the bag, a belt or a pocket. Swing the clip out and it takes a lanyard.",
  },
  {
    src: "/v2/photo-pocket.webp",
    alt: "V2 sliding into the front pocket of a pair of golf trousers",
    action: null,
    title: "Then it's gone",
    body: "Everything folds back into 3.74 inches.",
  },
];

export default function Pocket() {
  return (
    <V2Shell draft="pocket" dark>
      <Page />
    </V2Shell>
  );
}

function Page() {
  const cta = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Hero cta={cta} />
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-44">
        <p className="mx-auto max-w-4xl text-balance font-brand text-3xl font-medium leading-[1.2] tracking-tight text-black sm:text-center sm:text-5xl">
          Same idea as the original. Eight tools instead of six, in a body an inch and a quarter shorter.
        </p>
      </section>
      <Story />
      <Size />
      <Dollar />
      <PreorderBar after={cta} />
    </>
  );
}

/** Same bones as the homepage hero: full-bleed photo on desktop, photo over panel on phones. */
function Hero({ cta }: { cta: React.RefObject<HTMLButtonElement | null> }) {
  return (
    <section className="relative flex min-h-svh flex-col overflow-hidden bg-surface">
      <div data-nav-dark className="relative h-[46svh] sm:absolute sm:inset-0 sm:h-auto">
        <Image src="/v2/photo-green.webp" alt="V2 folded on a putting green beside a golf ball" fill preload sizes="100vw" className="object-cover object-[72%_60%]" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-transparent sm:bg-[linear-gradient(75deg,rgba(0,0,0,.62),rgba(0,0,0,.12)_55%,transparent)]" />
      </div>
      <div className="relative flex flex-1 flex-col justify-center px-6 text-center sm:justify-end sm:px-16 sm:pb-16 sm:text-left">
        <h1 className="font-brand text-4xl font-bold uppercase leading-[0.95] tracking-tight text-zinc-900 min-[420px]:text-5xl sm:max-w-[12ch] sm:text-[clamp(3.25rem,5.2vw,6.5rem)] sm:text-white">
          8-in-1 golf multi-tool
        </h1>
        <p className="mt-4 text-xl font-normal tracking-wide text-zinc-600 sm:text-2xl sm:text-white">
          Half the size. Still everything but the swing.
        </p>
        <div className="mt-6 sm:flex sm:items-center sm:gap-6">
          <PreorderButton innerRef={cta} className="h-14 w-full text-lg sm:w-auto sm:!px-10" />
          <PreviewNote className="mt-3 text-zinc-600 sm:mt-0 sm:text-white/85" />
        </div>
      </div>
    </section>
  );
}

/** The tool stays in your hand while the round goes by. It ends as the configurator. */
function Story() {
  const { action, setAction, toggle } = useBuild();
  const items = useRef<(HTMLElement | null)[]>([]);
  const at = useRef(-1);
  const chips = useRef<HTMLDivElement>(null);

  // Whichever moment crosses the reading line decides what's open. Taps in
  // between are left alone until the next one arrives.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = innerHeight * (innerWidth >= 1024 ? 0.55 : 0.72);
      let next = -1;
      items.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top < line) next = i;
      });
      if (next === at.current) return;
      at.current = next;
      setAction(MOMENTS[next]?.action ?? null);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [setAction]);

  // Phones: keep the open tool's button in sight as the story moves on.
  useEffect(() => {
    const row = chips.current;
    const on = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    row?.scrollTo({ left: on ? on.offsetLeft - 20 : 0, behavior: "smooth" });
  }, [action]);

  const buttons = [...V2_TOOLS, ...V2_SWAPS];
  const now = buttons.find((b) => b.id === action);

  return (
    <section className="relative sm:grid sm:grid-cols-2">
      <div className="sticky top-0 z-20 h-[17.5rem] border-b border-black/10 bg-[#eef0f1] sm:h-svh sm:border-0">
        <Tool3D poster="/v2/poster-light.webp" options={{ light: true }} zoom={1.06} className="absolute inset-x-0 top-0 bottom-14 sm:bottom-40" />
        <div className="absolute inset-x-0 bottom-2 sm:bottom-8 sm:px-8">
          <p aria-live="polite" className="hidden min-h-12 max-w-md font-inter text-[15px] leading-snug text-zinc-600 sm:block">
            {now ? <><span className="font-medium text-black">{now.name}.</span> {now.how}</> : "Drag to turn it. Tap a part to open it."}
          </p>
          <div ref={chips} className="relative flex gap-1.5 overflow-x-auto px-5 [scrollbar-width:none] sm:mt-3 sm:flex-wrap sm:px-0">
            {buttons.map((b) => (
              <button
                key={b.id}
                type="button"
                aria-pressed={action === b.id}
                onClick={() => toggle(b.id)}
                className={`h-11 shrink-0 cursor-pointer rounded-lg border px-3 font-inter text-[15px] transition-colors sm:h-9 sm:text-sm ${
                  action === b.id ? "border-black bg-black text-white" : "border-black/15 bg-white text-black hover:border-black"
                }`}
              >
                {b.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        {MOMENTS.map((m, i) => (
          <article key={m.src} ref={(el) => { items.current[i] = el; }} className="pb-14 sm:pb-24">
            <Image src={m.src} alt={m.alt} width={1122} height={1402} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/5] w-full object-cover sm:aspect-square" />
            <div className="px-5 pt-6 sm:px-12 sm:pt-10">
              <h2 className="font-brand text-3xl font-medium leading-[1.08] tracking-tight text-black sm:text-5xl">{m.title}</h2>
              <p className="mt-3 max-w-md font-inter text-[17px] leading-relaxed text-zinc-600 sm:mt-5 sm:text-lg">{m.body}</p>
            </div>
          </article>
        ))}

        <article ref={(el) => { items.current[MOMENTS.length] = el; }} className="flex flex-col justify-center px-5 pb-20 pt-4 sm:min-h-svh sm:px-12 sm:py-24">
          <h2 className="font-brand text-4xl font-medium leading-[1.05] tracking-tight text-black sm:text-6xl">Make it yours</h2>
          <div className="mt-8 flex justify-between gap-x-2 sm:mt-12 sm:justify-start sm:gap-x-12">
            <Swatches part="flag" />
            <Swatches part="panel" />
          </div>
          <Engraving className="mt-6 max-w-lg" label="Engrave the flag" />
          <PreorderButton className="mt-8 h-14 w-full max-w-lg text-lg" />
          <p className="mt-4 max-w-lg font-inter text-[15px] leading-relaxed text-zinc-600">
            $1 holds your place and this build. It&apos;s refundable until you order.
          </p>
        </article>
      </div>
    </section>
  );
}

function Size() {
  return (
    <section className="grid bg-surface sm:grid-cols-2">
      <Image src="/v2/photo-flatlay.webp" alt="V2 beside a golf ball, tees, a pencil and a glove" width={1122} height={1402} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/5] h-full w-full object-cover" />
      <div className="flex flex-col justify-center gap-12 px-5 py-20 sm:gap-20 sm:px-12 sm:py-24">
        <div>
          <h2 className="font-brand text-4xl font-medium leading-[1.05] tracking-tight text-black sm:text-6xl">About half the bulk</h2>
          <p className="mt-5 max-w-md font-inter text-lg leading-relaxed text-zinc-600">
            Shown to scale. The knife and Torx driver stay with the original, so carry that one if you
            use them. V2&apos;s weight is our target.
          </p>
        </div>
        <TrueScale />
      </div>
    </section>
  );
}

function Dollar() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 sm:py-40">
      <div className="grid gap-14 sm:grid-cols-[1fr_1.4fr] sm:gap-20">
        <div>
          <h2 className="font-brand text-4xl font-medium leading-[1.05] tracking-tight text-black sm:text-6xl">What the dollar does</h2>
          <PreorderButton className="mt-8 h-14 w-full text-lg sm:mt-10 sm:w-auto sm:!px-10" />
        </div>
        <ol className="border-t border-black">
          {V2_STEPS.map((s) => (
            <li key={s.title} className="border-b border-black/15 py-7">
              <h3 className="font-inter text-xl font-medium text-black sm:text-2xl">{s.title}</h3>
              <p className="mt-2 max-w-lg font-inter text-[17px] leading-relaxed text-zinc-600">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
      <h2 className="mt-24 font-brand text-3xl font-medium tracking-tight text-black sm:mt-40 sm:text-4xl">Questions</h2>
      <V2Faq className="mt-6 sm:mt-10" />
    </section>
  );
}
