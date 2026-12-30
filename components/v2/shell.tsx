"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MobileMenu } from "@/components/mobile-menu";
import SiteFooter from "@/components/site-footer";
import { BuildProvider, useBuild } from "@/components/v2/build";
import { PreorderButton, PreorderNotice } from "@/components/v2/parts";
import { dollars, V2_PREORDER, type V2Color } from "@/lib/v2";
import { DRAFTS } from "@/lib/v2-drafts";

/**
 * The homepage's header, pointed at V2: same logo, links and floating pill, with
 * the V2 pre-order in place of Order. The pill never hides, so the button is
 * always on screen; only the logo slides away as you read down.
 */
function V2Header({ dark }: { dark: boolean }) {
  const { total, was } = useBuild();
  const [over, setOver] = useState(dark);
  const [up, setUp] = useState(true);
  const last = useRef(0);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      let hit = false;
      document.querySelectorAll<HTMLElement>("[data-nav-dark]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= 36 && r.bottom >= 36) hit = true;
      });
      setOver(hit);
      if (y < 80 || y < last.current - 4) setUp(true);
      else if (y > last.current + 4) setUp(false);
      last.current = y;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-50 flex items-center justify-between gap-3 px-4 py-4 sm:fixed sm:px-8 sm:py-5">
      <div
        className={`pointer-events-auto flex items-center gap-6 transition-[transform,color] duration-300 ${
          up ? "" : "sm:-translate-y-24"
        } ${over ? "text-white" : "text-zinc-900"}`}
      >
        <Link href="/" aria-label="Caddie Companion home" className="block">
          <Image
            src="/caddie-logo.png"
            alt="Caddie Companion"
            width={305}
            height={103}
            unoptimized
            loading="eager"
            className={`h-8 w-auto transition-[filter] duration-300 ${over ? "brightness-0 invert" : ""}`}
          />
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-semibold uppercase tracking-wide sm:ml-4 sm:flex">
          <Link href="/" className="underline-offset-4 hover:underline">The original</Link>
          <Link href="/about" className="underline-offset-4 hover:underline">About</Link>
        </nav>
      </div>

      <div className="pointer-events-auto hidden items-center gap-5 rounded-full bg-white/95 py-2 pl-7 pr-2.5 shadow-[0_3px_16px_-4px_rgba(0,0,0,0.2)] backdrop-blur sm:flex">
        <span className="flex flex-col leading-tight">
          <span className="text-base font-medium text-black">Caddie Companion V2</span>
          <span className="text-sm font-semibold text-black">Expected in {V2_PREORDER.ships}</span>
        </span>
        <PreorderButton className="!min-h-10 !rounded-full !px-5 !text-sm">
          Pre-order<span className="mx-2 text-white/50" aria-hidden>·</span>
          <span className="font-semibold tabular-nums">{dollars(total)}</span>
          <s className="ml-1.5 text-white/60 tabular-nums"><span className="sr-only">instead of </span>{dollars(was)}</s>
        </PreorderButton>
      </div>
      <div className="pointer-events-auto sm:hidden"><MobileMenu light={over} cta={<PreorderButton className="menu-link h-14 w-full text-lg" />} /></div>
    </header>
  );
}

/** Everything around a draft: the build, header, reveal footer, and a way to the next draft. */
export default function V2Shell({
  draft,
  children,
  dark = false,
  flag,
  panel,
  left,
}: {
  /** Left out on the real page, which has no way on to the next draft. */
  draft?: (typeof DRAFTS)[number]["slug"];
  children: ReactNode;
  /** The page opens on a dark or photographic hero. */
  dark?: boolean;
  flag?: V2Color;
  panel?: V2Color;
  /** What remains of the first batch, or null when it isn't known. */
  left?: number | null;
}) {
  const at = DRAFTS.findIndex((d) => d.slug === draft);
  const next = DRAFTS[(at + 1) % DRAFTS.length];
  return (
    <BuildProvider flag={flag} panel={panel} left={left}>
      <div className="relative z-10 bg-background" style={{ marginBottom: "var(--footer-h)" }}>
        <V2Header dark={dark} />
        <main>{children}</main>
        {/* Review aid. Goes away with the drafts. */}
        {draft && <nav aria-label="Drafts" className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-black/10 bg-white px-5 py-6 pb-28 font-inter text-[15px] text-zinc-600 sm:px-8 sm:pb-6">
          <Link href="/drafts/v2" className="underline-offset-4 hover:underline">
            Draft {at + 1} of {DRAFTS.length}: {DRAFTS[at].name}
          </Link>
          <Link href={`/drafts/v2/${next.slug}`} className="font-medium text-black underline-offset-4 hover:underline">
            Next draft: {next.name}
          </Link>
        </nav>}
      </div>
      <SiteFooter />
      <PreorderNotice />
    </BuildProvider>
  );
}
