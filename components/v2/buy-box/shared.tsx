"use client";

import { useSyncExternalStore } from "react";
import { useBuild } from "@/components/v2/build";
import { V2_SWAPS, V2_TOOLS, type ActionId } from "@/lib/v2";

/** Everything a visitor can open or take off, in the order a round uses it. */
export const ITEMS = [...V2_TOOLS, ...V2_SWAPS];

/** Defaults to the divider the site's `sm:` uses. */
export function useWide(query = "(min-width: 64rem)") {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(query).matches,
    () => true
  );
}

/** "Belt and lanyard clip" is the full story. Buttons get the short one. */
export const nick = (id: ActionId) => (id === "clip" ? "Belt clip" : ITEMS.find((t) => t.id === id)!.name);

/** What's open right now, and a clear way to fold it. */
export function OpenCaption({ className = "", closeClassName = "" }: { className?: string; closeClassName?: string }) {
  const { action, setAction } = useBuild();
  const now = ITEMS.find((t) => t.id === action);
  return (
    <>
      <div aria-live="polite" className={`pointer-events-none absolute left-4 right-16 top-4 sm:left-7 sm:top-6 sm:max-w-xs ${className}`}>
        {now && (
          <div key={now.id} className="hero-rise [animation-duration:.45s]!">
            <p className="font-brand text-xl font-medium leading-tight tracking-tight text-black sm:text-[1.75rem]">{now.name}</p>
            <p className="mt-1 font-inter text-sm leading-snug text-zinc-600 sm:mt-2 sm:text-base">{now.how}</p>
          </div>
        )}
      </div>
      {now && (
        <button
          type="button"
          onClick={() => setAction(null)}
          aria-label={`Put the ${now.name.toLowerCase().replace(/^(pull|swap) the /, "")} back`}
          className={`absolute right-2 top-2 grid h-11 w-11 cursor-pointer place-items-center rounded-full text-black transition-colors hover:bg-black/5 sm:right-4 sm:top-4 ${closeClassName}`}
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
            <path d="M2.5 2.5l11 11M13.5 2.5l-11 11" />
          </svg>
        </button>
      )}
    </>
  );
}

export function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={`h-4 w-4 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M6 3l5 5-5 5" />
    </svg>
  );
}
