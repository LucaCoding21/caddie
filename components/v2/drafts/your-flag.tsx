"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useBuild } from "@/components/v2/build";
import { Engraving, FlagShape, PreviewNote, PreorderBar, PreorderButton, Swatches, V2Faq } from "@/components/v2/parts";
import V2Shell from "@/components/v2/shell";
import Tool3D from "@/components/v2/tool-3d";
import { V2_COLORS, V2_STEPS, V2_SWAPS, V2_TOOLS, type ActionId, type V2Color } from "@/lib/v2";

const hex = (c: V2Color) => V2_COLORS.find((x) => x.id === c)!.hex;

const IDEAS: { text: string; flag: V2Color }[] = [
  { text: "DAD", flag: "Blue" },
  { text: "MULLIGAN", flag: "Red" },
  { text: "HOLE 7", flag: "Green" },
  { text: "NICE PAR", flag: "Black" },
  { text: "GIMME", flag: "Green" },
  { text: "M.J.K.", flag: "Black" },
  { text: "SINCE 1994", flag: "Blue" },
  { text: "FORE", flag: "Red" },
];

/** Type size that fits a name to a flag, in container widths. */
const fit = (text: string, max: number) => `${Math.min(max, 66 / Math.max(1, text.length * 0.68))}cqw`;

export default function YourFlag() {
  return (
    <V2Shell draft="your-flag" dark>
      <Page />
    </V2Shell>
  );
}

function Page() {
  const cta = useRef<HTMLButtonElement>(null);
  const { flag, engraving, action, setFlag, setEngraving, setAction } = useBuild();
  const name = engraving.trim();
  const top = () => scrollTo({ top: 0, behavior: "smooth" });
  const open = (a: ActionId) => { setAction(a); top(); };
  const now = [...V2_TOOLS, ...V2_SWAPS].find((t) => t.id === action);
  const hint = now ? <><span className="font-medium text-white">{now.name}.</span> {now.how}</> : "Drag to turn. Tap a part to open it.";

  return (
    <>
      <section className="relative flex min-h-svh flex-col bg-white sm:min-h-[max(100svh,46rem)]">
        {/* The page flies the flag you picked. */}
        <div className="relative h-[29.5rem] sm:h-auto sm:flex-1">
          <div
            data-nav-dark
            aria-hidden
            style={{ backgroundColor: hex(flag) }}
            className="absolute inset-x-0 top-0 h-[23.5rem] transition-colors duration-700 [clip-path:polygon(0_0,100%_0,90%_50%,100%_100%,0_100%)] sm:h-[78%] sm:[clip-path:polygon(0_0,100%_0,91%_50%,100%_100%,0_100%)]"
          />
          <div className="pointer-events-none absolute inset-x-5 top-20 text-white sm:left-8 sm:right-auto sm:top-[19%]">
            <h1 className="font-brand text-[2.75rem] font-medium leading-[0.98] tracking-tight sm:whitespace-nowrap sm:text-[clamp(3.25rem,min(6.2vw,11svh),7rem)]">
              Fly your
              <br />
              own flag
            </h1>
            <p className="mt-5 hidden max-w-xs font-inter text-lg leading-snug text-white/90 sm:block">
              Caddie Companion V2 is eight golf tools behind a magnetic flag. Pick a color. Add a name.
            </p>
            <p aria-live="polite" className="mt-6 hidden min-h-16 max-w-[14.5rem] text-balance font-inter text-[15px] leading-snug text-white/90 sm:block">
              {hint}
            </p>
          </div>
          <Tool3D
            poster="/v2/poster-face.webp"
            options={{ light: true }}
            rest={{ yaw: -8, pitch: 10, x: 2, y: 0, hw: 58 }}
            zoom={action === "engrave" ? 1.3 : 1}
            className={`absolute inset-x-0 bottom-0 top-[15.5rem] [mask-image:linear-gradient(#000_90%,transparent)] sm:left-[27%] sm:top-[34%] ${
              action === "spike" ? "sm:[mask-image:linear-gradient(90deg,transparent,#000_16%)]" : ""
            }`}
          />
          <p aria-hidden className="pointer-events-none absolute inset-x-5 bottom-0 text-center font-inter text-[15px] text-zinc-600 sm:hidden">
            {now ? now.name : "Drag to turn. Tap a part to open it."}
          </p>
        </div>

        <div className="mx-auto grid w-full max-w-[1440px] gap-4 px-5 pb-6 pt-5 sm:grid-cols-[auto_auto_minmax(0,1fr)_auto] sm:items-end sm:gap-x-[clamp(1.5rem,2.8vw,2.5rem)] sm:gap-y-10 sm:px-8 sm:pb-9 sm:pt-7">
          <Swatches part="flag" shape="flag" />
          <Swatches part="panel" className="max-sm:hidden" />
          <Engraving label="Name or initials" placeholder="What goes on it?" />
          <div>
            <PreorderButton innerRef={cta} className="h-14 w-full whitespace-nowrap text-lg sm:h-12 sm:w-[clamp(13rem,20vw,18rem)] sm:text-base" />
          </div>
          <Swatches part="panel" className="sm:hidden" />
          <p className="font-inter text-[15px] text-zinc-600 sm:col-span-4 sm:-mt-4">
            Refundable until you order. Design preview, final product may vary.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pt-20 sm:px-8 sm:pt-32">
        <h2 className="font-brand text-4xl font-medium leading-[1.05] tracking-tight text-black sm:text-6xl">Stuck on what to put?</h2>
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-6 sm:mt-14 sm:grid-cols-4 sm:gap-x-6 sm:gap-y-10">
          {IDEAS.map((i) => (
            <li key={i.text}>
              <button
                type="button"
                onClick={() => { setFlag(i.flag); setEngraving(i.text); top(); }}
                aria-label={`Put ${i.text} on a ${i.flag.toLowerCase()} flag`}
                className="block w-full cursor-pointer transition-transform duration-300 ease-out hover:-translate-y-1.5 motion-reduce:transition-none"
              >
                <BigFlag text={i.text} color={hex(i.flag)} max={15} />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto grid max-w-[1440px] items-center gap-8 px-5 pt-24 sm:grid-cols-[1.5fr_1fr] sm:gap-20 sm:px-8 sm:pt-40">
        <Image src="/v2/tool-flag.webp" alt="V2 with its flag lifted off the magnets" width={900} height={675} sizes="(min-width: 1024px) 60vw, 100vw" className="w-full rounded-xl bg-[#eef0f1]" />
        <div>
          <h2 className="font-brand text-4xl font-medium leading-[1.05] tracking-tight text-black sm:text-5xl">Change it when you like</h2>
          <p className="mt-5 max-w-md font-inter text-lg leading-relaxed text-zinc-600">
            Magnets hold the flag on. Lift it with a fingernail and snap on another color, or a new name.
          </p>
          <button type="button" onClick={() => open("flag")} className="mt-5 h-11 cursor-pointer font-inter text-lg font-medium text-black underline underline-offset-4">
            Pull it off in 3D
          </button>
        </div>
      </section>

      <section className="relative mt-24 sm:mt-40">
        <Image src="/v2/photo-gift.webp" alt="V2 in a small navy gift box beside a blank card" width={1536} height={1024} sizes="100vw" className="aspect-[4/5] w-full object-cover sm:aspect-[2/1]" />
        <div className="px-5 pt-8 sm:absolute sm:bottom-10 sm:left-8 sm:max-w-lg sm:rounded-xl sm:bg-white sm:p-10">
          <h2 className="font-brand text-3xl font-medium leading-[1.08] tracking-tight text-black sm:text-4xl">Their name, on something they&apos;ll use</h2>
          <p className="mt-4 font-inter text-[17px] leading-relaxed text-zinc-600">
            No size to guess. V2 doesn&apos;t have a ship date yet, so if you need something to wrap now,{" "}
            <Link href="/select-color" className="font-medium text-black underline underline-offset-4">the original</Link> is
            ready to buy.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pt-24 sm:px-8 sm:pt-40">
        <h2 className="font-brand text-4xl font-medium leading-[1.05] tracking-tight text-black sm:text-6xl">What&apos;s behind the flag</h2>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/v2/fan-light.webp" alt="V2 with all eight tools open" width={1800} height={948} loading="lazy" className="mx-auto mt-8 w-full max-w-5xl sm:mt-4" />
        <ul className="grid border-t border-black/15 sm:grid-cols-2 sm:gap-x-16">
          {V2_TOOLS.map((t) => (
            <li key={t.id} className="border-b border-black/15">
              <button type="button" onClick={() => open(t.id)} className="group flex w-full cursor-pointer items-baseline justify-between gap-6 py-4 text-left font-inter">
                <span className="text-lg font-medium text-black underline-offset-4 group-hover:underline sm:text-xl">{t.name}</span>
                <span className="text-right text-[15px] text-zinc-600 sm:text-[17px]">{t.when}</span>
              </button>
            </li>
          ))}
        </ul>
        <PreviewNote className="mt-4 text-zinc-600" />
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 sm:py-40">
        <ol className="grid gap-10 sm:grid-cols-3 sm:gap-12">
          {V2_STEPS.map((s) => (
            <li key={s.title}>
              <h3 className="font-brand text-2xl font-medium leading-tight tracking-tight text-black sm:text-3xl">{s.title}</h3>
              <p className="mt-3 max-w-sm font-inter text-[17px] leading-relaxed text-zinc-600">{s.body}</p>
            </li>
          ))}
        </ol>
        <V2Faq className="mt-20 sm:mt-32" />
      </section>

      {/* The same flag again, now with their name on it. */}
      <section className="overflow-hidden pb-24 sm:pb-32">
        <div className="mr-5 sm:mr-8">
          <BigFlag text={name || "Your name"} color={hex(flag)} max={15} />
        </div>
        <div className="mt-8 flex flex-col gap-4 px-5 sm:flex-row sm:items-center sm:gap-8 sm:px-8">
          <PreorderButton className="h-14 w-full text-lg sm:w-auto sm:!px-10" />
          <p className="font-inter text-[17px] text-zinc-600">$1 holds this build. Take it back any time before you order.</p>
        </div>
      </section>
      <PreorderBar after={cta} />
    </>
  );
}

/** The product's swallowtail, lettered the way the engraving is. */
function BigFlag({ text, color, max }: { text: string; color: string; max: number }) {
  return (
    <span className="relative block aspect-[100/34] w-full [container-type:inline-size]">
      <FlagShape color={color} className="absolute inset-0 h-full w-full" />
      <span
        style={{ fontSize: fit(text, max) }}
        className="absolute inset-y-0 left-[20%] right-[13%] flex items-center justify-center whitespace-nowrap font-inter font-semibold leading-none tracking-tight text-white"
      >
        {text}
      </span>
    </span>
  );
}

