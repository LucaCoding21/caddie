import type { ToolId } from "@/lib/v2";

/** The four places. `x` is how far along the aerial each one sits, in percent. */
export const STOPS: { place: string; short: string; ids: [ToolId, ToolId]; x: number; y: number }[] = [
  { place: "Before you tee off", short: "Tee", ids: ["cleat", "clip"], x: 5.6, y: 51 },
  { place: "Out on the fairway", short: "Fairway", ids: ["brush", "spike"], x: 51.5, y: 51 },
  { place: "Once you're on the green", short: "Green", ids: ["divot", "marker"], x: 67.5, y: 46 },
  { place: "When you make the turn", short: "Turn", ids: ["opener", "cigar"], x: 88.6, y: 47.5 },
];

/** The same spots on `hole-above.webp`, the wider aerial, as a part of its width and height.
    It has 1154px more on the left and 110px above and below. */
export const FLAGS = STOPS.map((s) => ({ x: (s.x * 21.72 + 1154) / 4040, y: (s.y * 7.24 + 110) / 944 }));

/** Every tool, doing its job. Square, each in its own place and light, so they don't look like a set.
    The tool in them is traced from the 3D model at its true size; see app/drafts/README.md.
    `pos` keeps the action in frame when a crop isn't square. */
export const USE: Record<ToolId, { src: string; alt: string; pos: string }> = {
  cleat: { src: "/v2/work-cleat.webp", alt: "V2's two steel pins turning a spike on a golf shoe in the back of a car", pos: "50% 50%" },
  clip: { src: "/v2/work-clip-bag.webp", alt: "V2 hanging from a golf bag by its open clip", pos: "75% 50%" },
  brush: { src: "/v2/work-brush-towel.webp", alt: "V2's brush scrubbing mud off a wedge face", pos: "60% 45%" },
  spike: { src: "/v2/work-spike-towel.webp", alt: "V2's steel point scraping dirt out of a wedge groove", pos: "60% 50%" },
  divot: { src: "/v2/work-divot-hand.webp", alt: "V2's divot fork pushed into the green, closing up a ball mark", pos: "50% 60%" },
  marker: { src: "/v2/work-ball-marker.webp", alt: "V2's steel ball marker going down next to a ball, with V2 on the green below it", pos: "50% 0%" },
  opener: { src: "/v2/work-opener.webp", alt: "V2's bottle opener lifting the cap off a bottle on a picnic table", pos: "50% 45%" },
  cigar: { src: "/v2/work-cigar-table.webp", alt: "V2's cigar cutter about to close on the end of a cigar", pos: "65% 50%" },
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

/** The same thing in the plainest words, for the phone list, where it is always showing. */
export const PLAIN: Record<ToolId, string> = {
  divot: "Fixes divots on the green.",
  marker: "Marks your ball on the green.",
  brush: "Brushes dirt off your clubs.",
  spike: "Cleans the grooves on your clubs.",
  cleat: "Tightens the spikes on your golf shoes.",
  clip: "Clips to your belt, pocket or lanyard.",
  opener: "Opens beer and other bottles.",
  cigar: "Cuts the end off a cigar.",
};
