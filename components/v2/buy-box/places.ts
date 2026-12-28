import type { ToolId } from "@/lib/v2";

/** The four places. `x` is how far along the aerial each one sits, in percent. */
export const STOPS: { place: string; short: string; ids: [ToolId, ToolId]; x: number; y: number }[] = [
  { place: "Before you tee off", short: "Tee", ids: ["cleat", "clip"], x: 5.6, y: 51 },
  { place: "Out on the fairway", short: "Fairway", ids: ["brush", "spike"], x: 51.5, y: 51 },
  { place: "Once you're on the green", short: "Green", ids: ["divot", "marker"], x: 67.5, y: 46 },
  { place: "When you make the turn", short: "Turn", ids: ["opener", "cigar"], x: 88.6, y: 47.5 },
];

/** Every tool, doing its job. `pos` keeps the action in frame when a tall crop cuts the sides. */
export const USE: Record<ToolId, { src: string; alt: string; pos: string }> = {
  cleat: { src: "/v2/photo-cleat.webp", alt: "V2's two steel prongs turning a spike on a golf shoe", pos: "58% 50%" },
  clip: { src: "/v2/photo-bag.webp", alt: "V2 clipped to a canvas golf bag", pos: "50% 55%" },
  brush: { src: "/v2/photo-brush.webp", alt: "V2's club brush cleaning mud off a wedge", pos: "50% 50%" },
  spike: { src: "/v2/photo-groove.webp", alt: "The steel point on V2's brush scraping dirt out of a wedge groove", pos: "62% 50%" },
  divot: { src: "/v2/photo-divot.webp", alt: "V2's divot fork lifting a pitch mark on a green", pos: "50% 60%" },
  marker: { src: "/v2/photo-marker.webp", alt: "V2's steel ball marker going down behind a ball", pos: "36% 60%" },
  opener: { src: "/v2/photo-opener.webp", alt: "V2's bottle opener lifting a cap on a clubhouse terrace", pos: "48% 50%" },
  cigar: { src: "/v2/photo-cigar.webp", alt: "A cigar set through V2's cutter", pos: "52% 50%" },
};

/** The moment you'd reach for each tool. Written on its photo, so it has to make sense alone. */
export const WHEN: Record<ToolId, string> = {
  cleat: "Before you tee off",
  clip: "While you walk the course",
  brush: "After a muddy shot",
  spike: "While you wait your turn",
  divot: "After your ball lands",
  marker: "Before your buddy putts",
  opener: "When you make the turn",
  cigar: "After a good hole",
};

/** What each tool does, short enough for a small tile. */
export const DOES: Record<ToolId, string> = {
  divot: "Fixes the dent your ball left",
  marker: "Saves your spot on the green",
  brush: "Gets the mud off your clubs",
  spike: "Digs out what the brush can't reach",
  cleat: "Tightens the spikes on your shoes",
  clip: "Keeps it on your belt or bag",
  opener: "Opens a cold one",
  cigar: "A clean cut for the back nine",
};
