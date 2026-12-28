import type { ComponentType, CSSProperties, ReactNode } from "react";

/* Ways to name the current place on the course map. Wide screens only; phones have numbers.
   The page shows "Angled line"; the others are kept.
   Each one is drawn from the spot itself, a point with no size, except the caption. */

/** `x`, `y`: from the spot to the middle of the place. `w`, `h`: a frame round it. All in the
    aerial photo's own pixels, so `--px` (one of those on screen) scales them. */
export type Place = { place: string; x: number; y: number; w: number; h: number };

const px = (n: number) => `calc(${n} * var(--px))`;
const SOFT = "[text-shadow:0_1px_8px_rgba(0,0,0,.5)]";

/** 1. A pin in the ground. The flag has the same notch as the one on the V2. */
function Flag({ place }: Place) {
  return (
    <div className="absolute bottom-0 left-0 flex items-start">
      <span className="note-line h-32 w-[1.5px] bg-white" />
      <span className="note-name whitespace-nowrap bg-white py-2.5 pl-3.5 pr-7 font-inter text-[15px] font-medium leading-none text-black [clip-path:polygon(0_0,100%_0,calc(100%-11px)_50%,100%_100%,0_100%)]">{place}</span>
    </div>
  );
}

/** 2. Four thin corners round the place, and its name above them. */
function Corners({ place, x, y, w, h }: Place) {
  const corner = "absolute h-5 w-5 border-white";
  return (
    <div className="note-name absolute -translate-x-1/2 -translate-y-1/2" style={{ left: px(x), top: px(y), width: px(w), height: px(h) }}>
      <span className={`${corner} left-0 top-0 border-l border-t`} />
      <span className={`${corner} right-0 top-0 border-r border-t`} />
      <span className={`${corner} bottom-0 left-0 border-b border-l`} />
      <span className={`${corner} bottom-0 right-0 border-b border-r`} />
      <span className={`absolute bottom-full right-0 mb-3 whitespace-nowrap font-inter text-base font-medium leading-none text-white ${SOFT}`}>{place}</span>
    </div>
  );
}

/** 3. One hairline that leaves the spot up to the left and runs on under the name. */
function Callout({ place }: Place) {
  return (
    <div className="absolute bottom-0 right-0 flex items-start">
      <span className={`relative h-7 whitespace-nowrap pl-2 font-inter text-base font-medium leading-none text-white ${SOFT}`}>
        <span className="note-word block">{place}</span>
        <span className="note-under absolute inset-x-0 bottom-0 h-px origin-right bg-white" />
      </span>
      <svg viewBox="0 0 56 84" aria-hidden className="mt-[calc(1.75rem-.5px)] h-[84px] w-14 shrink-0 overflow-visible fill-none stroke-white">
        <path d="M56 84 0 0" pathLength={1} className="note-draw" />
      </svg>
    </div>
  );
}

/** 4. Large and see-through, as if painted on the grass just below the place. */
function Painted({ place, x, y, h }: Place) {
  return (
    <span className="note-name absolute -translate-x-1/2 whitespace-nowrap" style={{ left: px(x), top: px(y + h / 2 - 20) }}>
      <span className="font-brand text-[3.6cqw] font-semibold leading-none tracking-tight text-white/75 mix-blend-overlay [text-shadow:0_0_1px_rgba(255,255,255,.6)]">{place}</span>
    </span>
  );
}

/** 5. No pointer. The map already shows the place, so the name is a caption in the corner. */
function Caption({ place }: Place) {
  return <span className={`note-name absolute bottom-8 right-10 whitespace-nowrap font-brand text-[2.25rem] font-semibold leading-none tracking-tight text-white ${SOFT}`}>{place}</span>;
}

export const MAP_LABELS: { name: string; Label: ComponentType<Place>; corner?: boolean }[] = [
  { name: "Golf flag", Label: Flag },
  { name: "Thin corners", Label: Corners },
  { name: "Angled line", Label: Callout },
  { name: "On the grass", Label: Painted },
  { name: "Corner caption", Label: Caption, corner: true },
];

/** Puts a label at the spot, `left` across and halfway down, or gives it the whole map. */
export function MapLabel({ at = 2, left, unit, ...place }: Place & { at?: number; left: string; unit: string }): ReactNode {
  const { Label, corner } = MAP_LABELS[at];
  return (
    <div data-note aria-hidden style={{ "--px": unit, ...(corner ? {} : { left }) } as CSSProperties} className={`pointer-events-none absolute ${corner ? "inset-0" : "top-1/2"}`}>
      <Label {...place} />
    </div>
  );
}
