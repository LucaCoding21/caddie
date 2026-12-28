"use client";

import { useEffect, useId, useState, type ReactNode, type RefObject } from "react";
import { useBuild } from "@/components/v2/build";
import { V2_COLORS, V2_ENGRAVE_MAX, V2_FAQS, V2_PREVIEW_NOTE, type V2Color } from "@/lib/v2";

/* Controls every V2 draft shares. Each draft decides layout; these own the
   behaviour, so a colour, a name and the $1 button work the same everywhere. */

export const hexOf = (c: V2Color) => V2_COLORS.find((x) => x.id === c)!.hex;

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
  return (
    <fieldset className={className}>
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

/** The same field with nothing round it: soft gray, and the count only once you type. */
export function EngravingField({ className = "" }: { className?: string }) {
  const { engraving, setEngraving, setAction } = useBuild();
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-3 block font-inter text-sm text-zinc-500 sm:mb-2">Engraving</label>
      <div className="relative">
        <input
          id={id}
          type="text"
          value={engraving}
          maxLength={V2_ENGRAVE_MAX}
          onFocus={() => setAction("engrave")}
          onChange={(e) => setEngraving(e.target.value)}
          placeholder="Name or initials (optional)"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          // 16px or larger: iOS zooms the whole page into anything smaller.
          className="h-12 w-full rounded-xl bg-[#f4f5f6] pl-4 pr-16 font-inter text-base text-black outline-none ring-inset transition-shadow placeholder:text-zinc-500 hover:ring-1 hover:ring-zinc-300 focus:ring-1 focus:ring-zinc-500"
        />
        {engraving.length > 0 && (
          <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center font-inter text-[13px] tabular-nums text-zinc-500">
            {engraving.length}/{V2_ENGRAVE_MAX}
          </span>
        )}
      </div>
    </div>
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
export function ReserveButton({
  className = "",
  children = "Reserve my spot for $1",
  variant = "accent",
  innerRef,
}: {
  className?: string;
  children?: ReactNode;
  variant?: "accent" | "white";
  innerRef?: RefObject<HTMLButtonElement | null>;
}) {
  const { reserve, status } = useBuild();
  return (
    <button
      ref={innerRef}
      type="button"
      onClick={reserve}
      disabled={status === "sending"}
      className={`inline-flex min-h-12 cursor-pointer items-center justify-center rounded-xl px-6 font-inter text-base font-medium transition-[background-color,scale] duration-150 active:scale-[.98] disabled:cursor-wait disabled:opacity-70 ${
        variant === "white"
          ? "bg-white text-black hover:bg-zinc-200"
          : "bg-accent text-white hover:bg-accent-hover"
      } ${className}`}
    >
      {status === "sending" ? "Opening checkout…" : children}
    </button>
  );
}

/** Spoken and shown once the button has been pressed and couldn't leave the page. */
export function ReserveNotice() {
  const { status, flag, panel, engraving } = useBuild();
  const [closed, setClosed] = useState<string | null>(null);
  // Re-arm every time a new attempt starts.
  if (status === "sending" && closed) setClosed(null);
  const show = (status === "preview" || status === "error") && closed !== status;
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 sm:bottom-8">
      {show && (
        <div className="pointer-events-auto flex max-w-lg items-start gap-4 rounded-xl bg-[#111] py-4 pl-5 pr-3 font-inter text-[15px] leading-snug text-white shadow-2xl">
          {status === "preview" ? (
            <p>
              Checkout isn&apos;t switched on in this draft. It would open Shopify with a $1
              reservation for a {flag.toLowerCase()} flag on {panel.toLowerCase()} panels
              {engraving.trim() ? `, engraved “${engraving.trim()}”` : ""}.
            </p>
          ) : (
            <p>That didn&apos;t go through, and nothing was charged. Please try again.</p>
          )}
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
 * Phones: the $1 button stays within thumb reach once the page's own button has
 * scrolled away. `after` is that button, `also` one further down. Hidden while either is in view.
 */
export function ReserveBar({
  after,
  also,
  force = false,
}: {
  after: RefObject<HTMLElement | null>;
  also?: RefObject<HTMLElement | null>;
  /** Show regardless, for pages where the button is on screen but not usable yet. */
  force?: boolean;
}) {
  const { flag, panel, engraving } = useBuild();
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
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden
            className="grid h-9 w-16 shrink-0 place-items-center rounded-md transition-colors"
            style={{ backgroundColor: hexOf(panel) }}
          >
            <FlagShape color={hexOf(flag)} className={`h-4 w-11 ${flag === panel ? "opacity-70 brightness-150" : ""}`} />
          </span>
          <span className="min-w-0 font-inter leading-tight">
            <span className="block truncate text-[15px] font-medium text-black">{engraving.trim() || "Your V2"}</span>
            <span className="block truncate text-[13px] text-zinc-600">Refundable</span>
          </span>
        </div>
        <ReserveButton className="shrink-0 px-5">Reserve for $1</ReserveButton>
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
