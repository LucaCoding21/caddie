"use client";

import { useEffect, useState } from "react";
import { useBuild } from "@/components/v2/build";
import { Chevron, OpenCaption, nick, useWide } from "@/components/v2/buy-box/shared";
import type { ToolState, V2Engine } from "@/components/v2/engine";
import { ReserveButton } from "@/components/v2/parts";
import { V2_TOOLS } from "@/lib/v2";

const PRESS = "cursor-pointer touch-manipulation transition-[background-color,transform] duration-150 active:scale-[.97] motion-reduce:transition-none";

/** What slips out while the tool is shut, one per turn. */
const PEEKS: Partial<ToolState>[] = [{ divot: 0.55 }, { cleat: 0.8 }, { marker: 0.8 }, { brush: 0.15 }];
const BEAT = 950;

type Props = {
  engine: V2Engine | null;
  /** Everything out at once: what the first press shows. */
  fan: boolean;
  setFan: (on: boolean) => void;
};

/** One button that never moves. Its words change, so all eight can be opened
    without going looking, and it ends on the reservation. */
export default function OneButton({ engine, fan, setFan }: Props) {
  const { action, setAction } = useBuild();
  const at = V2_TOOLS.findIndex((t) => t.id === action);
  const [done, setDone] = useState(false);
  if (done && (action || fan)) setDone(false);

  const step = (by: number) => {
    const to = V2_TOOLS[at + by];
    setFan(!to && by < 0 && at === 0);
    setAction(to?.id ?? null);
    if (!to && by > 0) setDone(true);
  };

  return (
    <>
      <OpenCaption />
      {done && (
        <p className="hero-rise pointer-events-none absolute left-4 top-4 font-brand text-xl font-medium leading-tight tracking-tight text-black [animation-duration:.45s]! sm:left-7 sm:top-6 sm:text-[1.75rem]">
          That&apos;s all eight
        </p>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 flex flex-col items-center gap-3 *:pointer-events-auto sm:bottom-8 sm:gap-5">
        {done ? (
          <>
            <ReserveButton className="h-14 w-60 rounded-full! text-[17px]!" />
            <button type="button" onClick={() => setFan(true)} className="-my-1 h-10 cursor-pointer font-inter text-[15px] font-medium text-black underline underline-offset-4">See them again</button>
          </>
        ) : at >= 0 || (fan && !action) ? (
          <>
            {at >= 0 && (
              <div className="flex flex-col items-center gap-2.5">
                <p className="font-inter text-[15px] font-medium leading-none tabular-nums text-black">{at + 1} of 8</p>
                <span aria-hidden className="block h-[3px] w-28 overflow-hidden rounded-full bg-black/15 sm:w-40">
                  <span className="block h-full origin-left rounded-full bg-black transition-transform duration-300 motion-reduce:transition-none" style={{ transform: `scaleX(${(at + 1) / 8})` }} />
                </span>
              </div>
            )}
            <div className="relative">
              <button
                type="button"
                onClick={() => (at < 0 ? setFan(false) : step(-1))}
                aria-label={at < 0 ? "Fold it" : at ? `Back to the ${nick(V2_TOOLS[at - 1].id).toLowerCase()}` : "Back to all eight"}
                className={`${PRESS} absolute right-full top-1 mr-2 grid h-12 w-12 place-items-center rounded-full bg-white text-black shadow-[0_1px_4px_rgba(17,17,17,.22)] hover:bg-zinc-100 sm:mr-3`}
              >
                <Chevron className="rotate-180" />
              </button>
              {/* Takes over from the button that was just pressed, so a keyboard keeps its place. */}
              <button type="button" autoFocus={fan} onClick={() => step(1)} className={`${PRESS} inline-flex h-14 w-60 items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-black pl-7 pr-5 font-inter text-[17px] font-medium text-white hover:bg-zinc-800`}>
                {at < 7 ? `Next: ${nick(V2_TOOLS[at + 1].id).toLowerCase()}` : "Finish"} <Chevron className="shrink-0" />
              </button>
            </div>
          </>
        ) : (
          // Flag and brush swaps are opened by tapping the model, outside the count.
          !action && <Peek engine={engine} go={() => setFan(true)} />
        )}
      </div>
    </>
  );
}

/** The tool can't quite stay shut. A different part slips out each time, and the
    arrow kicks with it. Stands still for people who asked for less motion. */
function Peek({ engine, go }: { engine: V2Engine | null; go: () => void }) {
  const still = useWide("(prefers-reduced-motion: reduce)");
  const [beat, setBeat] = useState(0);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (still) return;
    const t = setInterval(() => setBeat((n) => n + 1), BEAT);
    return () => clearInterval(t);
  }, [still]);

  const out = near || beat % 3 === 2;
  const part = out ? PEEKS[Math.floor(beat / 3) % PEEKS.length] : null;
  useEffect(() => {
    if (!engine || !part) return;
    engine.peek(part);
    return () => engine.peek({});
  }, [engine, part]);

  return (
    <button
      type="button"
      onClick={go}
      onPointerEnter={(e) => setNear(e.pointerType === "mouse")}
      onPointerLeave={() => setNear(false)}
      className={`${PRESS} flex h-16 items-center gap-5 rounded-full bg-black pl-8 pr-2 font-inter text-lg font-medium text-white shadow-[0_10px_24px_-10px_rgba(0,0,0,.6)]`}
    >
      See what&apos;s inside
      <span aria-hidden className={`grid h-12 w-12 place-items-center rounded-full bg-white text-black transition-transform duration-300 ease-[cubic-bezier(.3,1.7,.5,1)] motion-reduce:transition-none ${out ? "translate-x-1 scale-110" : ""}`}>
        <Chevron className="h-5! w-5!" />
      </span>
    </button>
  );
}
