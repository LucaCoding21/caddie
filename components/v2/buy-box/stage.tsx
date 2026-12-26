"use client";

import Image from "next/image";
import { useState } from "react";
import { useBuild } from "@/components/v2/build";
import OneButton from "@/components/v2/buy-box/controls";
import type { ToolState, V2Engine } from "@/components/v2/engine";
import { PreviewNote } from "@/components/v2/parts";
import Tool3D from "@/components/v2/tool-3d";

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
const FAN = { yaw: -14, pitch: 22, x: 5, hw: 104 };

/** The live tool, with photos one tap away. Touching any control brings the tool back. */
export default function Stage() {
  const { flag, panel, engraving, action } = useBuild();
  const [engine, setEngine] = useState<V2Engine | null>(null);
  const [fan, setFan] = useState(false);
  if (fan && action) setFan(false);
  const build = `${flag}|${panel}|${engraving}|${action}|${fan}`;
  const [picked, setPicked] = useState<{ at: number; build: string } | null>(null);
  const photo = picked && picked.build === build ? PHOTOS[picked.at] : null;

  return (
    <div>
      <div className="overflow-hidden bg-[#eef0f1] max-sm:-mx-5 sm:rounded-xl">
        <div className="relative aspect-[10/9.6] sm:aspect-auto sm:h-[min(44rem,70vh)] sm:min-h-[27rem]">
          <Tool3D
            poster="/v2/poster-spine.webp"
            options={{ light: true }}
            rest={fan ? FAN : REST}
            idle={fan ? OUT : undefined}
            sway={4}
            onEngine={setEngine}
            className="absolute inset-0 bottom-14 sm:bottom-10"
          />
          <OneButton engine={engine} fan={fan} setFan={setFan} />
          {photo && (
            <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 60vw, 100vw" style={{ objectPosition: photo.pos }} className="z-20 object-cover" />
          )}
        </div>
      </div>

      <div className="mt-3 hidden gap-2 sm:flex">
        <Thumb on={!photo} onClick={() => setPicked(null)} label="Show the 3D model">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/v2/poster-spine.webp" alt="" className="h-full w-full scale-[1.15] bg-[#eef0f1] object-contain" />
        </Thumb>
        {PHOTOS.map((p, i) => (
          <Thumb key={p.src} on={photo === p} onClick={() => setPicked({ at: i, build })} label={`Show photo: ${p.alt}`}>
            <Image src={p.src} alt="" fill sizes="110px" style={{ objectPosition: p.pos }} className="object-cover" />
          </Thumb>
        ))}
      </div>
      <PreviewNote className="mt-3 text-zinc-600" />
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
      className={`relative h-16 w-20 cursor-pointer overflow-hidden rounded-lg after:absolute after:inset-0 after:rounded-lg ${
        on ? "after:ring-2 after:ring-inset after:ring-black" : "after:ring-1 after:ring-inset after:ring-black/10"
      }`}
    >
      {children}
    </button>
  );
}
