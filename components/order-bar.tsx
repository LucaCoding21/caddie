"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PRODUCT } from "@/lib/products";

/**
 * Phones and tablets, on the homepage: the order button stays within reach once the hero's own
 * one has scrolled away. Wide screens have the pill in the header for this. It steps aside
 * while another button to the buy page is on screen, and at the very bottom, where the
 * footer's links live.
 */
export default function OrderBar() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const end = scrollY + innerHeight > document.documentElement.scrollHeight - 120;
      const other = [...document.querySelectorAll<HTMLElement>("[data-order]")].some((el) => {
        const r = el.getBoundingClientRect();
        // The bar covers the last 80px or so, so a button down there isn't in reach yet.
        if (!r.width || r.bottom <= 0 || r.top >= innerHeight - 80) return false;
        // The hero stays pinned while the page slides over it, so ask what is really on top.
        const top = document.elementFromPoint(r.left + r.width / 2, Math.max(1, r.top + r.height / 2));
        return !!top && el.contains(top);
      });
      setOn(!end && !other);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      inert={!on}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-black/10 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 motion-reduce:transition-none sm:hidden ${
        on ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="mx-auto flex max-w-[40rem] items-center justify-between gap-4">
        <p className="min-w-0 font-inter leading-tight">
          <span className="block truncate text-[15px] font-medium text-black">{PRODUCT.title}</span>
          <span className="mt-0.5 block truncate text-[13px] text-zinc-600">Buy 2, get free shipping</span>
        </p>
        <Link href="/select-color" className="inline-flex min-h-12 shrink-0 items-center rounded-xl bg-accent px-5 font-inter text-base font-medium text-white transition-colors active:bg-accent-hover">
          Order now<span className="mx-2 text-white/40" aria-hidden>·</span>
          <span className="tabular-nums">${PRODUCT.priceCents / 100}</span>
        </Link>
      </div>
    </div>
  );
}
