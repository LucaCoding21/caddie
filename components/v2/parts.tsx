"use client";

import Image from "next/image";
import { useEffect, useEffectEvent, useId, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { useBuild } from "@/components/v2/build";
import { dollars, V2_COLORS, V2_COUNT, V2_EACH, V2_ENGRAVE_MAX, V2_FAQS, V2_PREORDER, V2_PREVIEW_NOTE, V2_SIZES, v2Saving, type V2Color, type V2Qty } from "@/lib/v2";

/* Controls every V2 draft shares. Each draft decides layout; these own the
   behaviour, so a colour, a name and the pre-order button work the same everywhere. */

export const hexOf = (c: V2Color) => V2_COLORS.find((x) => x.id === c)!.hex;

/** On a slow phone people tap before the page is live. The browser takes the tap but React never
    hears of it, so the page would show one thing and order another. This reads the inputs once
    everything is running and hands over what they already say. */
function useEarlyPick<T extends HTMLElement>(apply: (el: T) => void) {
  const ref = useRef<T>(null);
  const catchUp = useEffectEvent(() => {
    if (ref.current) apply(ref.current);
  });
  useEffect(() => catchUp(), []);
  return ref;
}

/** Four finishes. Native radios underneath, so arrow keys work for free. */
export function Swatches({
  part,
  dark = false,
  small = false,
  shape = "dot",
  showName = true,
  label = part === "flag" ? "Flag" : "Panels",
  valueText = (c) => c,
  className = "",
}: {
  part: "flag" | "panel";
  label?: string;
  /** How the chosen colour reads beside the label. */
  valueText?: (c: V2Color) => string;
  dark?: boolean;
  /** Smaller dots, close together, with a ring of its own color round the chosen one. */
  small?: boolean;
  /** `flag` draws the swallowtail instead of a dot. */
  shape?: "dot" | "flag";
  showName?: boolean;
  className?: string;
}) {
  const build = useBuild();
  const name = useId();
  const value = build[part];
  const pick = part === "flag" ? build.setFlag : build.setPanel;
  const field = useEarlyPick<HTMLFieldSetElement>((el) => {
    const early = el.querySelector<HTMLInputElement>("input:checked")?.value as V2Color | undefined;
    if (early && early !== value) pick(early);
  });
  return (
    <fieldset ref={field} className={className}>
      <legend className="mb-1.5 flex gap-1.5 font-inter text-sm">
        <span className={dark ? "text-white/60" : "text-zinc-500"}>{label}</span>
        {showName && <span key={value} className={`swap-in font-medium ${dark ? "text-white" : "text-black"}`}>{valueText(value)}</span>}
      </legend>
      <div className={small ? "-ml-1 -mt-1.5 flex" : "-ml-1 flex sm:-ml-1.5"}>
        {V2_COLORS.map((c) => (
          <label key={c.id} className={`relative grid h-11 cursor-pointer place-items-center ${small ? "w-7" : "min-w-10 px-1 sm:min-w-11 sm:px-1.5"}`}>
            <input
              type="radio"
              name={name}
              value={c.id}
              checked={value === c.id}
              onChange={() => pick(c.id)}
              className="peer absolute inset-0 cursor-pointer opacity-0"
              aria-label={`${c.id} ${part === "flag" ? "flag" : "panels"}`}
            />
            {shape === "flag" ? (
              <span
                aria-hidden
                className={`block border-b-2 pb-1.5 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${
                  value === c.id ? (dark ? "border-white" : "border-black") : "border-transparent"
                }`}
              >
                <FlagShape color={c.hex} className="h-6 w-14" />
              </span>
            ) : small ? (
              <span
                aria-hidden
                style={{
                  backgroundColor: c.hex,
                  // Chosen: the dot draws in and leaves a fine ring of its own color.
                  boxShadow: `inset 0 0 0 1.5px ${c.hex}, inset 0 0 0 ${value === c.id ? 4 : 0}px #fff`,
                }}
                className="block h-5 w-5 rounded-full transition-[box-shadow,scale] duration-200 ease-out peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[3px] peer-active:scale-90 peer-[:hover:not(:checked)]:scale-110 motion-reduce:transition-none"
              />
            ) : (
              <span
                aria-hidden
                style={{ backgroundColor: c.hex }}
                className={`block h-8 w-8 rounded-full ring-offset-[3px] transition-shadow peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[6px] ${
                  dark ? "ring-offset-[#0b0b0d]" : "ring-offset-white"
                } ${
                  value === c.id
                    ? dark ? "ring-2 ring-white" : "ring-2 ring-black"
                    : dark ? "ring-1 ring-white/25" : "ring-1 ring-black/10"
                }`}
              />
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The product's own flag outline: swallowtail notch, perforated hoist. */
export function FlagShape({ color, className = "", holes = true }: { color: string; className?: string; holes?: boolean }) {
  return (
    <svg viewBox="0 0 100 34" preserveAspectRatio="none" className={`block ${className}`} aria-hidden>
      <path
        fillRule="evenodd"
        fill={color}
        className="transition-[fill] duration-500"
        d={
          "M2 0H100L88 17L100 34H2Q0 34 0 32V2Q0 0 2 0Z" +
          (holes
            ? [[6, 8], [6, 17], [6, 26], [11, 12.5], [11, 21.5], [16, 8], [16, 17], [16, 26]]
                .map(([x, y]) => `M${x - 1.7} ${y}a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z`)
                .join("")
            : "")
        }
      />
    </svg>
  );
}

/** The biggest lettering that fits the flag in `EngravedFlag`, sized the way the 3D tool does it. */
function engravingSize(text: string) {
  const x = document.createElement("canvas").getContext("2d");
  if (!x) return 60;
  x.font = `600 100px ${getComputedStyle(document.documentElement).getPropertyValue("--font-inter") || "sans-serif"}`;
  return Math.min(160, (535 / Math.max(1, x.measureText(text).width)) * 100);
}

/** The flag up close with the name on it, in the colors picked. Renders of the 3D tool straight on,
    one for each panel color with the blue flag, and the other flags laid over it. */
function EngravedFlag({ className = "" }: { className?: string }) {
  const { panel, flag, engraving } = useBuild();
  const name = engraving.trim();
  // The placeholder's size is fixed, since the server can't measure.
  const size = useMemo(() => (name ? engravingSize(name) : 104), [name]);
  return (
    <span aria-hidden className={`block overflow-hidden rounded-xl bg-[#f7f8f8] py-4 pl-4 ${className}`}>
      <span className="relative block aspect-[1454/416]">
        <Image src={`/v2/engrave-${panel.toLowerCase()}.webp`} alt="" fill sizes="(min-width: 40rem) 320px, 92vw" />
        {flag !== "Blue" && <Image src={`/v2/engrave-flag-${flag.toLowerCase()}.webp`} alt="" fill sizes="(min-width: 40rem) 320px, 92vw" />}
        <svg viewBox="0 0 1454 416" className="absolute inset-0 h-full w-full">
          <text x="880" y={228 + size * 0.3} fontSize={size} textAnchor="middle" className={`fill-[#eceef0] font-inter font-semibold ${name ? "" : "opacity-50"}`}>
            {name || "Your name"}
          </text>
        </svg>
      </span>
    </span>
  );
}

/** A name for the tool on the stage: typed here, it shows up on its flag in 3D. On a phone the stage
    is far up the page by now, so the flag is shown again right above. Free on four, otherwise it says
    what it adds and the price on the button goes up with it. */
export function EngravingField({ className = "" }: { className?: string }) {
  const { qty, engraving, setEngraving, setAction } = useBuild();
  const id = useId();
  const input = useEarlyPick<HTMLInputElement>((el) => {
    if (el.value !== engraving) setEngraving(el.value);
  });
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-inter text-sm text-zinc-500">
        <EngravedFlag className="mb-3 sm:hidden" />
        <span className="flex justify-between gap-2 whitespace-nowrap">
          Engraving <span>{qty === V2_PREORDER.pack ? "Free" : `+${dollars(V2_PREORDER.engraveCents)}${qty > 1 ? " each" : ""}`}</span>
        </span>
      </label>
      <div className="relative">
        <input
          ref={input}
          id={id}
          type="text"
          value={engraving}
          maxLength={V2_ENGRAVE_MAX}
          onFocus={() => setAction("engrave")}
          onChange={(e) => setEngraving(e.target.value)}
          placeholder="Name or initials"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          // 16px or larger: iOS zooms the whole page into anything smaller.
          className={`h-11 w-full rounded-xl bg-[#f4f5f6] pl-3.5 ${engraving ? "pr-14" : "pr-3"} font-inter text-base text-black outline-none ring-inset transition-shadow placeholder:text-zinc-500 hover:ring-1 hover:ring-zinc-300 focus:ring-1 focus:ring-zinc-500`}
        />
        {engraving.length > 0 && (
          <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center font-inter text-[13px] tabular-nums text-zinc-500">
            {engraving.length}/{V2_ENGRAVE_MAX}
          </span>
        )}
      </div>
    </div>
  );
}

/** Spare brush heads. The pack of four comes with one for each; on one or two you add as many as you
    like, and adding one takes the head off the 3D tool. */
export function SpareHeads({ className = "" }: { className?: string }) {
  const { qty, spares, setSpares } = useBuild();
  const four = qty === V2_PREORDER.pack;
  const step = (to: number, label: string, d: string) => (
    <button
      type="button"
      aria-label={label}
      disabled={to < 0 || to > V2_PREORDER.spareMax}
      onClick={() => setSpares(to)}
      className="grid h-full w-10 cursor-pointer touch-manipulation place-items-center rounded-lg text-black outline-offset-[-2px] transition-colors hover:bg-zinc-200 disabled:cursor-default disabled:text-zinc-400 disabled:hover:bg-transparent sm:w-9"
    >
      <svg viewBox="0 0 16 16" aria-hidden className="h-3.5 w-3.5 fill-none stroke-current stroke-[1.75] [stroke-linecap:round]"><path d={d} /></svg>
    </button>
  );
  return (
    <div role="group" aria-label="Spare brush heads" className={`flex min-h-11 items-center gap-2.5 font-inter text-[15px] leading-tight text-black sm:min-h-8 ${className}`}>
      <Image src="/v2/spare-head.webp" alt="" width={192} height={104} sizes="48px" className="h-auto w-8 shrink-0 @min-[27.5rem]:w-11" />
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span>{four ? "Four spare brush heads" : "Spare brush head"}</span>
        {!four && <span className="text-sm tabular-nums text-zinc-500">{dollars(V2_PREORDER.spareCents)}</span>}
      </p>
      {four ? (
        <span className="ml-auto text-sm text-zinc-500">Free</span>
      ) : (
        <div className="ml-auto flex h-11 shrink-0 items-center rounded-xl bg-[#f4f5f6] sm:h-8 sm:rounded-lg">
          {step(spares - 1, "One less spare brush head", "M3 8h10")}
          <output aria-live="polite" className={`min-w-5 text-center font-medium tabular-nums ${spares ? "" : "text-zinc-500"}`}>{spares}</output>
          {step(spares + 1, "Add a spare brush head", "M3 8h10M8 3v10")}
        </div>
      )}
    </div>
  );
}

/** How the tools lie in each picture: fanned out from the screw they'd turn on, in degrees. */
const FAN: Record<V2Qty, number[]> = { 1: [-12], 2: [-11, 11], 4: [-21, -7, 7, 21] };

/** One, two or four, each with a picture of what arrives, in the colors picked so far, and its
    price next to the one it replaces. Native radios underneath. */
export function Quantity({ className = "" }: { className?: string }) {
  const { qty, setQty, left, pack } = useBuild();
  const name = useId();
  const field = useEarlyPick<HTMLFieldSetElement>((el) => {
    const now = el.querySelector<HTMLInputElement>("input:checked")?.value;
    const early = V2_SIZES.find((n) => String(n) === now);
    if (early && early !== qty) setQty(early);
  });
  return (
    <fieldset ref={field} className={`grid grid-cols-3 gap-2 font-inter sm:gap-2.5 ${className}`}>
      <legend className="sr-only">How many</legend>
      {V2_SIZES.map((n) => (
        <label key={n} className="relative cursor-pointer has-disabled:cursor-not-allowed has-disabled:opacity-50">
          <input
            type="radio"
            name={name}
            value={n}
            checked={qty === n}
            disabled={left !== null && left < n}
            onChange={() => setQty(n)}
            className="peer absolute inset-0 cursor-pointer opacity-0"
          />
          {n === V2_PREORDER.pack && (
            <span className="absolute left-2 top-2 z-10 whitespace-nowrap rounded bg-black px-1.5 py-px text-[11px] font-medium leading-snug text-white">Best value</span>
          )}
          <span className="flex h-full flex-col rounded-xl px-2.5 pb-2.5 pt-4 max-[24rem]:px-2 ring-1 ring-inset ring-zinc-300 transition-shadow peer-checked:bg-accent/[.04] peer-checked:ring-2 peer-checked:ring-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-[:hover:not(:checked)]:ring-zinc-500 sm:pt-3.5">
            <span aria-hidden className="relative mx-auto block h-19 w-full max-w-19 sm:[@media(42rem<height<=50rem)]:h-14 sm:[@media(42rem<height<=50rem)]:max-w-14 short:h-12 short:max-w-12">
              {pack.slice(0, n).map((u, i) => (
                <span
                  key={i}
                  className="absolute inset-x-0 top-[56%] -translate-y-1/2 drop-shadow-[0_1px_1px_rgba(0,0,0,.4)]"
                  style={{ rotate: `${FAN[n][i]}deg`, transformOrigin: n === 1 ? undefined : "7% 50%" }}
                >
                  <UnitChip panel={u.panel} flag={u.flag} />
                </span>
              ))}
            </span>
            {/* What each one costs. The button says what the order comes to. */}
            <span className="mt-1 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-base font-medium leading-tight tabular-nums text-black">
              <span className="w-full @min-[27.5rem]:w-auto">{V2_COUNT[n]}</span>
              <span className="whitespace-nowrap">{dollars(V2_EACH[n])}{n > 1 && " each"}</span>
            </span>
            <span className="mt-0.5 whitespace-nowrap text-sm leading-tight tabular-nums text-zinc-500">
              MSRP <s>{dollars(V2_PREORDER.msrpCents)}</s>
            </span>
            {n > 1 && (
              <span className="mt-1 text-xs font-medium leading-snug text-[#17693a] @min-[27.5rem]:text-[13px]">
                {n === V2_PREORDER.pack ? (
                  <>
                    {/* A narrow card has no room for the last one on a line of its own. */}
                    <span className="block text-balance @min-[27.5rem]:hidden">Free shipping, engraving and brush heads</span>
                    <span className="hidden whitespace-pre-line @min-[27.5rem]:block">{"Free shipping\nFree engraving\nFree brush heads"}</span>
                  </>
                ) : "Free shipping"}
              </span>
            )}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

/** With more than one in the order: which one the colors and name below belong to. */
export function WhichOne({ className = "" }: { className?: string }) {
  const { qty, units, at, setAt } = useBuild();
  const name = useId();
  if (qty === 1) return null;
  return (
    <fieldset className={`font-inter ${className}`}>
      <legend className="mb-2 text-sm text-zinc-500 sm:sr-only">Make each one your own</legend>
      <div className={`grid gap-2 ${qty === 2 ? "grid-cols-2" : "grid-cols-4"}`}>
        {units.map((u, i) => (
          <label key={i} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              checked={at === i}
              onChange={() => setAt(i)}
              aria-label={`Number ${i + 1}: ${u.flag} flag, ${u.panel.toLowerCase()} panels${u.engraving.trim() ? `, engraved ${u.engraving.trim()}` : ""}`}
              className="peer absolute inset-0 cursor-pointer opacity-0"
            />
            <span aria-hidden className="grid h-11 place-items-center rounded-lg bg-zinc-100 sm:h-10 short:h-8 px-2 ring-1 ring-inset ring-transparent transition-shadow peer-checked:ring-2 peer-checked:ring-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-[:hover:not(:checked)]:ring-zinc-300">
              <UnitChip panel={u.panel} flag={u.flag} className="w-full max-w-28" />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** A V2 in miniature, in its own colors: one render of the tool, with the flag and the panels
    tinted through masks cut from that same render. */
export function UnitChip({ panel, flag, className = "" }: { panel: V2Color; flag: V2Color; className?: string }) {
  const tint = (part: "flag" | "panel", color: string) => (
    <span className="absolute inset-0 transition-colors" style={{ backgroundColor: color, mask: `url(/v2/chip-${part}.webp) 0 0 / 100% 100% no-repeat` }} />
  );
  return (
    <span aria-hidden className={`relative block aspect-[440/95] shrink-0 ${className}`}>
      <Image src="/v2/chip-tool.webp" alt="" fill sizes="110px" className="object-contain" />
      {panel !== "Black" && tint("panel", hexOf(panel))}
      {/* The same color twice would vanish, and black needs the most help. */}
      {tint("flag", flag !== panel ? hexOf(flag) : flag === "Black" ? "#4a4d54" : `color-mix(in srgb, ${hexOf(flag)} 72%, white)`)}
    </span>
  );
}

/** What this order saves against the regular price. The one green thing on the page. */
export function Saving({ className = "" }: { className?: string }) {
  const { qty, left } = useBuild();
  if (left === 0) return null;
  return (
    <p className={`flex items-center justify-center gap-2 font-inter text-base font-medium text-[#17693a] ${className}`}>
      <svg viewBox="0 0 16 16" aria-hidden className="h-4 w-4 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"><path d="M3 8.5 6.5 12 13 4.5" /></svg>
      <span>You&apos;re saving <span key={qty} className="swap-in tabular-nums">{dollars(v2Saving(qty))}</span> on this order</span>
    </p>
  );
}

/** Where the counter starts when the page opens, and how long it takes to reach the real number. */
const COUNT_FROM = 500;
const COUNT_MS = 2400;

/** Rolls a number down from `COUNT_FROM` the first time it's properly on screen, slowing as it lands.
    Until then `shown` is null and the number is blank, so the real number never flashes first. */
function useCountDown(n: number, on: boolean) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [shown, setShown] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!on || !el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let first = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        const late = first && getComputedStyle(el.querySelector("[data-digit]")!).opacity === "1";
        first = false;
        if (!entry.isIntersecting) return setShown(COUNT_FROM);
        io.disconnect();
        // So slow to load that the real number is already up. Leave it be.
        if (late) return setShown(n);
        setShown(COUNT_FROM);
        const start = performance.now() + 350;
        const tick = (now: number) => {
          const t = Math.min(1, Math.max(0, (now - start) / COUNT_MS));
          setShown(n + Math.ceil((COUNT_FROM - n) * (1 - t) ** 3));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      // The phone's order bar covers the bottom of the screen.
      { threshold: 1, rootMargin: "0px 0px -80px 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [n, on]);
  return { ref, shown };
}

/** What's left of the first batch, as one big number so it gets seen.
    Live from Shopify, or only the size of the batch if Shopify won't say: never made up.
    `countDown` rolls it down to that number when the page opens. */
export function SpotsLeft({ countDown = false, className = "" }: { countDown?: boolean; className?: string }) {
  const { left } = useBuild();
  const n = left ?? V2_PREORDER.batch;
  // Under 100 it would lose a digit on the way down and shove the words along.
  const counts = countDown && n >= 100 && n < COUNT_FROM;
  const { ref, shown } = useCountDown(n, counts);
  return (
    <p ref={ref} className={`flex items-baseline gap-2 font-inter text-[15px] text-zinc-600 ${className}`}>
      <span className="sr-only">{n}</span>
      <span aria-hidden data-digit className={`font-brand text-[1.625rem] font-semibold leading-none tracking-tight tabular-nums text-black ${counts && shown === null ? "count-wait" : ""}`}>
        {shown ?? n}
      </span>
      {n > 0 ? "left in the first batch" : "left. The first batch is sold out"}
    </p>
  );
}

/** Name or initials. Types straight onto the flag of the 3D model. */
export function Engraving({
  dark = false,
  className = "",
  inputClassName = "",
  label = "Engraving",
  placeholder = "Name or initials",
}: {
  dark?: boolean;
  className?: string;
  inputClassName?: string;
  label?: string;
  placeholder?: string;
}) {
  const { engraving, setEngraving, setAction } = useBuild();
  const id = useId();
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between font-inter text-sm">
        <label htmlFor={id} className={dark ? "text-white/60" : "text-zinc-500"}>{label}</label>
        <span className={`tabular-nums ${dark ? "text-white/50" : "text-zinc-500"}`} aria-live="off">
          {engraving.length ? `${engraving.length} of ${V2_ENGRAVE_MAX}` : "Optional"}
        </span>
      </div>
      <input
        id={id}
        type="text"
        value={engraving}
        maxLength={V2_ENGRAVE_MAX}
        onFocus={() => setAction("engrave")}
        onChange={(e) => setEngraving(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="done"
        // 16px or larger: iOS zooms the whole page into anything smaller.
        className={`h-12 w-full rounded-lg border px-4 font-inter text-base outline-none transition-colors ${
          dark
            ? "border-white/25 bg-transparent text-white placeholder:text-white/45 focus:border-white"
            : "border-black/20 bg-white text-black placeholder:text-zinc-500 focus:border-black"
        } ${inputClassName}`}
      />
    </div>
  );
}

/** The one action on the page. Always says what it costs. */
export function PreorderButton({
  className = "",
  children,
  variant = "accent",
  innerRef,
}: {
  className?: string;
  children?: ReactNode;
  variant?: "accent" | "white";
  innerRef?: RefObject<HTMLButtonElement | null>;
}) {
  const { preorder, status, qty, left, total, was } = useBuild();
  const gone = left !== null && left < qty;
  return (
    <button
      ref={innerRef}
      type="button"
      onClick={preorder}
      disabled={status === "sending" || gone}
      className={`inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl px-6 font-inter text-base font-medium transition-[background-color,scale] duration-150 active:scale-[.98] disabled:opacity-70 ${gone ? "disabled:cursor-not-allowed" : "disabled:cursor-wait"} ${
        variant === "white"
          ? "bg-white text-black hover:bg-zinc-200"
          : "bg-accent text-white hover:bg-accent-hover"
      } ${className}`}
    >
      {gone ? "Sold out" : status === "sending" ? "Opening checkout…" : children ?? (
        <>
          Pre-order {qty === 1 ? "" : `${V2_COUNT[qty].toLowerCase()} `}for {dollars(total)}
          <s className="ml-2.5 font-normal text-white/70"><span className="sr-only">instead of </span>{dollars(was)}</s>
        </>
      )}
    </button>
  );
}

/** Spoken and shown once the button has been pressed and couldn't leave the page. */
export function PreorderNotice() {
  const { status } = useBuild();
  const [closed, setClosed] = useState<string | null>(null);
  // Re-arm every time a new attempt starts.
  if (status === "sending" && closed) setClosed(null);
  const show = (status === "preview" || status === "error") && closed !== status;
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 sm:bottom-8">
      {show && (
        <div className="pointer-events-auto flex max-w-lg items-start gap-4 rounded-xl bg-[#111] py-4 pl-5 pr-3 font-inter text-[15px] leading-snug text-white shadow-2xl">
          <p>
            {status === "preview"
              ? "Pre-orders aren't open yet. Nothing was charged."
              : "That didn't go through, and nothing was charged. Please try again."}
          </p>
          <button
            type="button"
            onClick={() => setClosed(status)}
            className="-my-1 h-9 shrink-0 cursor-pointer rounded-lg px-3 text-white/70 hover:text-white"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Phones: the pre-order button stays within thumb reach once the page's own button has
 * scrolled away. `after` is that button, `also` one further down. Hidden while either is in view.
 */
export function PreorderBar({
  after,
  also,
  force = false,
}: {
  after: RefObject<HTMLElement | null>;
  also?: RefObject<HTMLElement | null>;
  /** Show regardless, for pages where the button is on screen but not usable yet. */
  force?: boolean;
}) {
  const { flag, panel, qty, left, total } = useBuild();
  const [away, setOn] = useState(false);
  const [end, setEnd] = useState(false);
  const on = (away || force) && !end;
  useEffect(() => {
    if (!after.current) return;
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen[e.isIntersecting ? "add" : "delete"](e.target);
      setOn(!seen.size);
    });
    for (const el of [after.current, also?.current]) if (el) io.observe(el);
    return () => io.disconnect();
  }, [after, also]);
  // Step aside at the very bottom, where the footer's policy links live.
  useEffect(() => {
    const check = () => setEnd(scrollY + innerHeight > document.documentElement.scrollHeight - 120);
    addEventListener("scroll", check, { passive: true });
    return () => removeEventListener("scroll", check);
  }, []);
  return (
    <div
      inert={!on}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-black/10 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 motion-reduce:transition-none sm:hidden ${
        on ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <UnitChip panel={panel} flag={flag} className="w-16 max-[23rem]:hidden" />
          <span className="min-w-0 font-inter leading-tight">
            <span className="block truncate text-[15px] font-medium text-black">{qty === 1 ? "Your V2" : `${V2_COUNT[qty]} V2s`}</span>
            <span className="block truncate text-[13px] font-medium text-black">{left ?? V2_PREORDER.batch} left</span>
          </span>
        </div>
        <PreorderButton className="shrink-0 px-5">Pre-order for {dollars(total)}</PreorderButton>
      </div>
    </div>
  );
}

export function PreviewNote({ className = "" }: { className?: string }) {
  return <p className={`font-inter text-[13px] ${className}`}>{V2_PREVIEW_NOTE}</p>;
}

/** Same plus-sign rows as the homepage FAQ, on native <details>. */
export function V2Faq({ dark = false, className = "" }: { dark?: boolean; className?: string }) {
  return (
    <div className={`border-t ${dark ? "border-white/15" : "border-black/10"} ${className}`}>
      {V2_FAQS.map((f) => (
        <details key={f.q} name="v2-faq" className={`group border-b ${dark ? "border-white/15" : "border-black/10"}`}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 md:py-6 [&::-webkit-details-marker]:hidden">
            <span className={`font-inter text-lg font-medium md:text-xl ${dark ? "text-white" : "text-black"}`}>{f.q}</span>
            <span
              aria-hidden
              className={`shrink-0 text-2xl font-light leading-none transition-transform duration-300 group-open:rotate-45 ${dark ? "text-white/60" : "text-zinc-500"}`}
            >
              +
            </span>
          </summary>
          <p className={`max-w-2xl pb-6 pr-10 font-inter text-base leading-[1.6] ${dark ? "text-white/70" : "text-zinc-600"}`}>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
