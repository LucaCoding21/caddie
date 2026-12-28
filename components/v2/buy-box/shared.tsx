"use client";

import { useSyncExternalStore } from "react";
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

export function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={`h-4 w-4 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M6 3l5 5-5 5" />
    </svg>
  );
}
