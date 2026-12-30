"use client";

import { useId, useState, type FormEvent } from "react";
import { trackMetaCustom } from "@/lib/meta-pixel";

type State = "idle" | "sending" | "done" | "invalid" | "failed";

/** For people who like V2 but won't pre-order. Kept quieter than the pre-order button. */
export function NotifyMe({ className = "" }: { className?: string }) {
  const id = useId();
  const [state, setState] = useState<State>("idle");
  const wrong = state === "invalid" || state === "failed";

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setState("sending");
    try {
      const res = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) trackMetaCustom("NotifyV2");
      setState(res.ok ? "done" : res.status === 400 ? "invalid" : "failed");
    } catch {
      setState("failed");
    }
  }

  return (
    <div data-notify className={`rounded-md border border-zinc-300 p-5 font-inter min-[40rem]:grid min-[40rem]:grid-cols-2 min-[40rem]:gap-x-10 min-[40rem]:p-8 sm:block sm:border-0 sm:p-0 ${className}`}>
      <p className="text-lg font-medium text-black">Not ready yet?</p>
      <div aria-live="polite">
        {state === "done" ? (
          <p className="swap-in mt-1.5 text-base leading-relaxed text-zinc-600">Got it. You&apos;re on the list.</p>
        ) : (
          <p className="mt-1.5 text-base leading-relaxed text-zinc-600">We&apos;ll email you when it&apos;s ready.</p>
        )}
      </div>
      {state !== "done" && (
        <form onSubmit={send} noValidate className="mt-5 min-[40rem]:col-start-2 min-[40rem]:row-span-2 min-[40rem]:row-start-1 min-[40rem]:mt-0 min-[40rem]:self-center sm:mt-5">
          <label htmlFor={id} className="sr-only">Email</label>
          <div className="flex gap-2">
            <input
              id={id}
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@email.com"
              aria-invalid={state === "invalid"}
              aria-describedby={wrong ? `${id}-error` : undefined}
              onChange={() => wrong && setState("idle")}
              // 16px or larger: iOS zooms the whole page into anything smaller.
              className="h-12 min-w-0 flex-1 rounded-md bg-[#f4f5f6] px-4 text-base text-black outline-none ring-inset transition-shadow placeholder:text-zinc-500 hover:ring-1 hover:ring-zinc-300 focus:ring-1 focus:ring-zinc-500"
            />
            <button type="submit" disabled={state === "sending"} className="h-12 shrink-0 cursor-pointer rounded-md border border-zinc-300 px-5 text-base font-medium text-black transition-[border-color,scale] duration-150 hover:border-black active:scale-[.97] disabled:cursor-wait disabled:opacity-60">
              {state === "sending" ? "Sending…" : "Tell me"}
            </button>
          </div>
          {/* Hidden from people, catches bots. */}
          <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
          <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-[#b1231f] empty:hidden">
            {state === "invalid" && "That email doesn't look right. Mind checking it?"}
            {state === "failed" && "That didn't send. Please try again, or write to info@caddiecompanion.com."}
          </p>
        </form>
      )}
    </div>
  );
}
