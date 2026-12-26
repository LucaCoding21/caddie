"use client";

import { useState } from "react";
import { useWide } from "@/components/v2/buy-box/shared";

type Row = { label: string; names: string[]; at: number; pick: (i: number) => void };

const ROOMY = "(min-width: 80rem) and (min-height: 48rem)";

/** Review aid: flips drafts in place. Goes away once they're chosen. */
export default function Switcher({ rows }: { rows: Row[] }) {
  // Until someone says otherwise it's open where there's room for it, and a small
  // pill anywhere it would sit on the Reserve button.
  const [choice, setChoice] = useState<boolean | null>(null);
  const roomy = useWide(ROOMY);
  const open = choice ?? roomy;
  return (
    <aside
      aria-label="Draft switcher"
      className="fixed bottom-[5.25rem] left-3 z-50 font-inter text-white sm:bottom-5 sm:left-auto sm:right-5"
    >
      {open ? (
        <div className="flex items-start gap-3 rounded-2xl bg-[#161618]/95 p-3 shadow-lg sm:pl-4">
          <div className="flex flex-col gap-2.5">
            {rows.map((r) => (
              <div key={r.label} role="group" aria-label={r.label} className="sm:flex sm:items-center sm:justify-between sm:gap-5">
                <p className="whitespace-nowrap text-[13px] leading-tight text-white/65">
                  {r.label}
                  <span className="ml-1.5 font-medium text-white sm:ml-0 sm:block sm:min-w-32">{r.names[r.at]}</span>
                </p>
                <div className="mt-1.5 flex gap-1 sm:mt-0">
                  {r.names.map((n, i) => (
                    <button
                      key={n}
                      type="button"
                      title={n}
                      aria-label={`${r.label} ${i + 1}: ${n}`}
                      aria-pressed={i === r.at}
                      onClick={() => r.pick(i)}
                      className={`h-11 w-11 cursor-pointer rounded-lg text-[15px] font-medium tabular-nums transition-colors sm:h-9 sm:w-9 ${i === r.at ? "bg-white text-black" : "bg-white/10 hover:bg-white/25"}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setChoice(false)} aria-label="Hide the draft switcher" className="-mr-1 -mt-1 grid h-9 w-9 cursor-pointer place-items-center rounded-lg hover:bg-white/10">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
              <path d="M2.5 2.5l11 11M13.5 2.5l-11 11" />
            </svg>
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setChoice(true)} className="h-11 cursor-pointer rounded-full bg-[#161618]/95 px-4 text-sm font-medium shadow-lg">
          Switch drafts {rows.map((r) => r.at + 1).join(" / ")}
        </button>
      )}
    </aside>
  );
}
