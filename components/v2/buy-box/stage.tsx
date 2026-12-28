"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useBuild } from "@/components/v2/build";
import ToolControls from "@/components/v2/buy-box/controls";
import { useWide } from "@/components/v2/buy-box/shared";
import type { Pose, ToolState, V2Engine } from "@/components/v2/engine";
import Tool3D from "@/components/v2/tool-3d";
import type { ActionId } from "@/lib/v2";

export const PHOTOS = [
  { src: "/v2/photo-divot.webp", alt: "V2's divot fork lifting a pitch mark on a green", pos: "50% 62%" },
  { src: "/v2/photo-brush.webp", alt: "V2's club brush cleaning mud off a wedge", pos: "50% 48%" },
  { src: "/v2/photo-pocket.webp", alt: "V2 sliding into a trouser pocket", pos: "40% 50%" },
  { src: "/v2/photo-bag.webp", alt: "V2 clipped to a canvas golf bag", pos: "50% 60%" },
  { src: "/v2/photo-green.webp", alt: "V2 folded on a putting green beside a ball", pos: "60% 50%" },
];

/** Engine's SPINE pose, spelled out so the 3D code stays out of the first load. */
const REST = { yaw: -21, pitch: 47.7 };
/** Every tool out at once, and the angle that shows them all. */
const OUT: Partial<ToolState> = { opener: 0.66, divot: 1, brush: 0.9, cleat: 1, cigar: 0.82, clip: 0.56 };
const FAN = { yaw: -14, pitch: 22, x: 8, y: -10, hw: 108 };
/** Close in on the working end of each tool. */
const FRAMES: Partial<Record<ActionId, Partial<Pose>>> = {
  divot: { x: 44, hw: 48 },
  brush: { x: 70, y: -3, hw: 52 },
  marker: { x: 24, y: 3, hw: 48 },
  opener: { x: 48, y: -3, hw: 48 },
  cleat: { x: -38, hw: 44 },
  cigar: { x: -52, y: -15, hw: 60 },
  clip: { x: -50, y: -4, hw: 54 },
  newbrush: { x: 70, hw: 64 },
};
/** With everything open, the brush head means the brush, not swapping it. */
const ALIAS = { newbrush: "brush" } as const;

/** The strip names things, so the model's own name tag stays off. */
const quiet = () => {};

/** The live tool, open, with a strip that moves in on each part, and photos one tap away. It matches the
    folded poster first, then opens. Touching any control brings the tool back. */
export default function Stage() {
  const { flag, panel, engraving, action, setAction } = useBuild();
  const [engine, setEngine] = useState<V2Engine | null>(null);
  // The folded poster fades out first, or it ghosts over the tool as it opens.
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!engine) return;
    const t = setTimeout(() => setOpen(true), 550);
    return () => clearTimeout(t);
  }, [engine]);
  // The name and strip take the bottom left, so a close-up sits a touch
  // above centre.
  const wide = useWide();
  const close = !!action && action !== "engrave";
  const build = `${flag}|${panel}|${engraving}|${action}`;
  const [picked, setPicked] = useState<{ at: number; build: string } | null>(null);
  const photo = picked && picked.build === build ? PHOTOS[picked.at] : null;
  // Each photo has its own layer and its own crop. The last one holds still underneath
  // until the next has loaded and faded in, so nothing jumps between them.
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState<string[]>([]);
  const [under, setUnder] = useState<string | null>(null);
  const pick = (at: number) => {
    if (photo === PHOTOS[at]) return;
    setNear(true);
    setUnder(photo?.src ?? null);
    setPicked({ at, build });
  };

  return (
    <div>
      <div className="sm:flex sm:gap-3">
      {/* Heading for these loads the photos, so the first press is ready too. */}
      <div className="hidden shrink-0 flex-col gap-2 sm:flex" onPointerEnter={() => setNear(true)} onFocus={() => setNear(true)}>
        <Thumb on={!photo} onClick={() => { setPicked(null); setAction(null); }} label="Show the whole tool">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/v2/poster-spine.webp" alt="" className="h-full w-full scale-[1.15] bg-[#f7f8f8] object-contain" />
        </Thumb>
        {PHOTOS.map((p, i) => (
          <Thumb key={p.src} on={photo === p} onClick={() => pick(i)} label={`Show photo: ${p.alt}`}>
            <Image src={p.src} alt="" fill sizes="110px" style={{ objectPosition: p.pos }} className="object-cover" />
          </Thumb>
        ))}
      </div>
      <div className="min-w-0 flex-1 overflow-hidden bg-[#f7f8f8] max-[40rem]:-mx-5 min-[40rem]:rounded-xl">
        <div className="relative aspect-[10/9.6] min-[40rem]:aspect-[10/7] sm:aspect-auto sm:h-[min(50rem,calc(100vh-13rem))] sm:min-h-[27rem]">
          <Tool3D
            poster="/v2/poster-spine.webp"
            options={{ light: true }}
            rest={open ? FAN : REST}
            idle={open ? OUT : undefined}
            frames={FRAMES}
            alias={action ? undefined : ALIAS}
            shift={close ? [0, wide ? 0.03 : 0.07] : open && !wide ? [0, 0.05] : undefined}
            zoom={close ? (wide ? 0.9 : 0.98) : open && wide ? 0.93 : 1}
            onHover={quiet}
            onEngine={setEngine}
            className="absolute inset-0"
          />
          <ToolControls ready={open} />
          {near && PHOTOS.map((p) => {
            const top = photo === p;
            const seen = !!photo && (top || under === p.src) && loaded.includes(p.src);
            return (
              <Image
                key={p.src}
                src={p.src}
                alt={top ? p.alt : ""}
                aria-hidden={!top}
                fill
                loading="eager"
                sizes="(min-width: 1024px) 60vw, 100vw"
                onLoad={() => setLoaded((l) => (l.includes(p.src) ? l : [...l, p.src]))}
                style={{ objectPosition: p.pos }}
                className={`object-cover transition-opacity duration-200 ease-out motion-reduce:transition-none ${top ? "z-22" : under === p.src ? "z-21" : "z-20"} ${seen ? "opacity-100" : "pointer-events-none opacity-0"}`}
              />
            );
          })}
        </div>
      </div>
      </div>
    </div>
  );
}

function Thumb({ on, onClick, label, children }: { on: boolean; onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={on}
      onClick={onClick}
      className={`relative h-16 w-16 cursor-pointer overflow-hidden rounded-lg outline-none transition-opacity duration-300 after:absolute after:inset-0 after:rounded-lg after:ring-inset after:ring-zinc-400 hover:opacity-100 focus-visible:opacity-100 focus-visible:after:ring-2 motion-reduce:transition-none ${
        on ? "after:ring-1" : "opacity-70"
      }`}
    >
      {children}
    </button>
  );
}
