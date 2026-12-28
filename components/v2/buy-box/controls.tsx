"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useBuild } from "@/components/v2/build";
import { ITEMS, nick } from "@/components/v2/buy-box/shared";
import { TOUR } from "@/components/v2/buy-box/tour";
import type { ToolId } from "@/lib/v2";

const ORDER: ("all" | ToolId)[] = ["all", ...TOUR];
const ALL = "Everything out";

/** A strip of small close-ups. Pressing one moves the 3D view in on that tool, with its
    name and one line above the strip. The first tile, or pressing a chosen one again,
    shows every tool out at once. The strip fades out where there is more to see, and
    slides to centre the chosen tile, so the next ones are always within reach. */
export default function ToolControls({ ready, touring, onTake }: {
  ready: boolean;
  /** The tools are being shown one by one on their own. */
  touring: boolean;
  /** The visitor has taken over. */
  onTake: () => void;
}) {
  const { action, toggle, setAction } = useBuild();
  const row = useRef<HTMLDivElement>(null);
  /** Which sides have more to see. */
  const [more, setMore] = useState({ left: false, right: true });

  const tool = ITEMS.find((t) => t.id === action);
  const now = tool
    ? { id: tool.id, name: nick(tool.id), how: tool.how }
    : ready && !action
      ? { id: "all", name: ALL, how: "Pick one to see it up close." }
      : null;
  const at = ORDER.findIndex((id) => id === now?.id);

  // Runs for taps on the model too, not just on the strip.
  useEffect(() => {
    const r = row.current;
    const tile = r?.children[at] as HTMLElement | undefined;
    if (!r || !tile) return;
    r.scrollTo({
      left: tile.offsetLeft + tile.offsetWidth / 2 - r.clientWidth / 2,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [at]);

  return (
    <>
      <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex flex-col items-start sm:inset-x-7 sm:bottom-7">
        {/* Quiet during the tour, or a screen reader would read every tool out. */}
        <div aria-live={touring ? "off" : "polite"}>
          {now && (
            <div key={now.id} className="hero-rise pb-3 [animation-duration:.45s]!">
              <p className="font-brand text-[15px] font-semibold leading-tight tracking-tight text-black sm:text-base">{now.name}</p>
              <p className="mt-1 font-inter text-xs leading-snug text-zinc-600 sm:text-[13px]">{now.how}</p>
            </div>
          )}
        </div>
        <div
          ref={row}
          role="group"
          aria-label="Choose a tool"
          onTouchMove={onTake}
          onWheel={(e) => { if (e.deltaX) onTake(); }}
          onFocus={(e) => { if (e.target.matches(":focus-visible")) onTake(); }}
          onScroll={(e) => {
            const r = e.currentTarget;
            const left = r.scrollLeft > 4;
            const right = r.scrollLeft + r.clientWidth < r.scrollWidth - 4;
            if (left !== more.left || right !== more.right) setMore({ left, right });
          }}
          style={{
            maskImage: `linear-gradient(to right, ${more.left ? "transparent" : "black"}, black 2rem, black calc(100% - 2rem), ${more.right ? "transparent" : "black"})`,
          }}
          className="pointer-events-auto relative flex w-[15.75rem] gap-1.5 overflow-x-auto overscroll-x-contain [scrollbar-width:none] sm:w-[16.25rem] sm:gap-2"
        >
          {ORDER.map((id, i) => (
            <button
              key={id}
              type="button"
              aria-label={id === "all" ? ALL : nick(id)}
              aria-pressed={i === at}
              title={id === "all" ? ALL : nick(id)}
              onClick={() => {
                onTake();
                if (id === "all") setAction(null);
                // Pressing the one the tour has open keeps it open.
                else if (touring) setAction(id);
                else toggle(id);
              }}
              className="group relative h-11 w-11 shrink-0 cursor-pointer transition-[scale] duration-150 active:scale-[.93] motion-reduce:transition-none touch-manipulation overflow-hidden rounded-lg bg-white after:absolute after:inset-0 after:rounded-lg after:ring-inset after:ring-zinc-400 focus-visible:after:ring-2 aria-pressed:after:ring-1 not-aria-pressed:hover:after:ring-1 not-aria-pressed:hover:after:ring-zinc-300"
            >
              <Image
                src={`/v2/thumb-${id === "all" ? "every" : id}.webp`}
                alt=""
                width={192}
                height={192}
                sizes="44px"
                className={`h-full w-full object-cover transition-[opacity,scale] duration-300 group-hover:scale-105 group-hover:opacity-100 group-aria-pressed:opacity-100 motion-reduce:transition-none ${at < 0 ? "" : "opacity-75"}`}
              />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
